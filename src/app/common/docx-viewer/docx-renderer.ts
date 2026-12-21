import {parseAsync, renderDocument} from 'docx-preview';
import {markParagraphContinuation} from './docx-layout';
import {docxWithLegacyHyperlinks} from './docx-legacy-hyperlinks';

// docx-preview publishes WordDocument as any. Keep the subset of its intermediate
// representation we use here, separate from the viewer and the sanitised DOM.
interface HeaderFooterRef {
  type: string;
  id: string;
}

interface SectionProperties {
  pageSize?: {height?: string};
  columns?: {numberOfColumns?: number};
  pageNumber?: {start?: number; format?: string};
  titlePage?: boolean;
  headerRefs?: HeaderFooterRef[];
  footerRefs?: HeaderFooterRef[];
}

interface WordNode {
  type: string;
  children?: WordNode[];
  break?: string;
  pageBreakBefore?: boolean;
  keepLines?: boolean;
  keepNext?: boolean;
  verticalMerge?: 'restart' | 'continue';
  styleName?: string;
  sectionProps?: SectionProperties;
  className?: string;
  text?: string;
  charType?: string;
  fieldRun?: boolean;
  cssStyle?: Record<string, string>;
  src?: string;
  srcRect?: number[];
}

interface WordPart {
  rootElement?: WordNode;
  _xmlDocument?: XMLDocument;
}

interface WordStyle {
  id: string;
  basedOn?: string;
  isDefault?: boolean;
  target?: string;
  paragraphProps?: WordNode;
}

interface WordDocument {
  documentPart: WordPart & {body: WordNode & {props: SectionProperties}};
  settingsPart?: {settings?: {evenAndOddHeaders?: boolean}};
  stylesPart?: WordPart & {styles: WordStyle[]};
  parts: WordPart[];
  fontTablePart?: {
    fonts: {name: string; embedFontRefs: {id: string; key: string; type: string}[]}[];
  };
  loadFont(id: string, key: string): Promise<string>;
}

function* descendants(node: WordNode): Generator<WordNode> {
  for (const child of node.children ?? []) {
    yield child;
    yield* descendants(child);
  }
}

// docx-preview scales a crop about the centre of the original image. Centre
// the visible rectangle first, before scaling and applying Word's rotation.
function alignCrop(image: WordNode): void {
  if (!image.srcRect) {
    return;
  }
  const [left, top, right, bottom] = image.srcRect;
  const width = 1 - left - right;
  const height = 1 - top - bottom;
  if (width <= 0 || height <= 0 || !(left || top || right || bottom)) {
    return;
  }

  image.cssStyle['clip-path'] =
    `inset(${top * 100}% ${right * 100}% ${bottom * 100}% ${left * 100}%)`;
  image.cssStyle.transform =
    `scale(${1 / width}, ${1 / height}) ` +
    `translate(${(right - left) * 50}%, ${(bottom - top) * 50}%)`;
  // The renderer still supplies the rotation. Don't apply the crop twice.
  delete image.srcRect;
}

// docx-preview discards table indentation (w:w) and the reference frames of
// floating pictures. Recover them from the same XML parts it already parsed.
function restoreFormatting(part: WordPart, root: WordNode): void {
  const xml = part._xmlDocument;
  if (!xml) {
    return;
  }
  const word = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main';
  const relations = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
  const tables = xml.getElementsByTagNameNS(word, 'tbl');
  const rows = xml.getElementsByTagNameNS(word, 'tr');
  const paragraphs = xml.getElementsByTagNameNS(word, 'p');
  let paragraphIndex = 0;
  let rowIndex = 0;
  const pictures: Map<string, Element[]> = new Map();
  for (const drawing of xml.getElementsByTagNameNS(word, 'drawing')) {
    const id = drawing.querySelector('blip')?.getAttributeNS(relations, 'embed');
    if (id) {
      if (!pictures.has(id)) {
        pictures.set(id, []);
      }
      pictures.get(id).push(drawing);
    }
  }
  let index = 0;
  for (const node of descendants(root)) {
    if (node.type === 'paragraph') {
      const widowControl = paragraphs[paragraphIndex++]?.querySelector('pPr > widowControl');
      if (
        widowControl &&
        ['false', '0', 'off'].includes(widowControl.getAttributeNS(word, 'val'))
      ) {
        node.className = (node.className ?? '') + ' allow-widows';
      }
    }
    if (node.type === 'row') {
      const row = rows[rowIndex++];
      const noSplit = row?.querySelector('trPr > cantSplit');
      const height = row?.querySelector('trPr > trHeight');
      if (height && height.getAttributeNS(word, 'hRule') !== 'exact') {
        node.className = (node.className ?? '') + ' minimum-row-height';
      }
      if (noSplit && !['false', '0', 'off'].includes(noSplit.getAttributeNS(word, 'val'))) {
        node.className = (node.className ?? '') + ' keep-row';
      }
    }
    if (node.type === 'table') {
      const props = tables[index++]?.getElementsByTagNameNS(word, 'tblPr')[0];
      const indent = props?.getElementsByTagNameNS(word, 'tblInd')[0];
      const layout = props?.getElementsByTagNameNS(word, 'tblLayout')[0];
      if (layout?.getAttributeNS(word, 'type') === 'fixed') {
        node.cssStyle ??= {};
        node.cssStyle['table-layout'] = 'fixed';
      }
      const twips = Number(indent?.getAttributeNS(word, 'w'));
      if (
        twips &&
        indent.getAttributeNS(word, 'type') === 'dxa' &&
        !node.cssStyle?.['margin-left']
      ) {
        node.cssStyle ??= {};
        node.cssStyle['margin-inline-start'] = twips / 20 + 'pt';
      }
    }
    if (node.type !== 'drawing') {
      continue;
    }
    const image = node.children?.find((child) => child.type === 'image');
    if (!image) {
      continue;
    }
    alignCrop(image);
    const drawing = pictures.get(image.src)?.shift();
    if (!drawing) {
      continue;
    }
    // DrawingML mirrors the cropped picture in its local axes. docx-preview
    // then prepends the rotation to this transform.
    const transform = drawing.querySelector('pic > spPr > xfrm');
    const flipX = ['1', 'true'].includes(transform?.getAttribute('flipH'));
    const flipY = ['1', 'true'].includes(transform?.getAttribute('flipV'));
    if (flipX || flipY) {
      const scale = `scale(${flipX ? -1 : 1}, ${flipY ? -1 : 1})`;
      image.cssStyle.transform = scale + ' ' + (image.cssStyle.transform ?? '');
    }
    const alpha = drawing.querySelector('blip > alphaModFix')?.getAttribute('amt');
    if (alpha && Number.isFinite(Number(alpha))) {
      image.cssStyle.opacity = String(Number(alpha) / 100000);
    }
    const horizontal = drawing.querySelector('anchor > positionH');
    const vertical = drawing.querySelector('anchor > positionV');
    if (horizontal?.getAttribute('relativeFrom') === 'page') {
      node.className = 'page-x';
    }
    if (drawing.querySelector('anchor > wrapSquare')) {
      node.className = (node.className ?? '') + ' wrap-square';
    }
    if (vertical?.getAttribute('relativeFrom') === 'page') {
      node.className = (node.className ?? '') + ' page-y';
    }
    const align = horizontal?.querySelector('align')?.textContent;
    if (align === 'right' || align === 'center') {
      node.className = (node.className ?? '') + ' align-' + align;
    }
  }
}

// docx-preview resolves basedOn later, during rendering. Resolve only the
// pagination flags here, with explicit false values overriding base styles.
function paginationStyles(styles: WordStyle[]) {
  const byId = new Map(styles.map((style) => [style.id, style]));
  const flags: Map<string, Pick<WordNode, 'keepNext' | 'keepLines'>> = new Map();
  for (const style of styles) {
    if (!style.id || style.target !== 'p') {
      continue;
    }
    const seen: Set<string> = new Set();
    let current = style;
    let keepNext: boolean;
    let keepLines: boolean;
    while (current && !seen.has(current.id)) {
      seen.add(current.id);
      keepNext ??= current.paragraphProps?.keepNext;
      keepLines ??= current.paragraphProps?.keepLines;
      current = current.basedOn && byId.get(current.basedOn);
    }
    flags.set(style.id, {keepNext, keepLines});
  }
  return flags;
}

// A saved break records the last editor's layout. For measurable, single-column
// sheets let the browser reflow the whole section between explicit breaks.
function preparePagination(doc: WordDocument): void {
  const body = doc.documentPart.body;
  const styles = paginationStyles(doc.stylesPart?.styles ?? []);
  const defaultStyle = doc.stylesPart?.styles.find(
    (style) => style.isDefault && style.target === 'p',
  );
  const word = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main';
  const styleElements = doc.stylesPart?._xmlDocument?.getElementsByTagNameNS(word, 'style');
  const language = Array.from(styleElements ?? [])
    .find((element) => element.getAttributeNS(word, 'styleId') === defaultStyle?.id)
    ?.querySelector('rPr > lang')
    ?.getAttributeNS(word, 'val');
  let canReflow = true;
  for (const node of descendants(body)) {
    if (node.type === 'paragraph') {
      // Some editors leave an empty run in otherwise blank styled paragraphs.
      // Let the paragraph mark determine the line height in that case.
      if (
        node.styleName &&
        node.children?.every((run) => run.type === 'run' && !run.children?.length)
      ) {
        node.children = [];
      }
      // Apply default paragraph run formatting over the document run defaults.
      node.styleName ??= defaultStyle?.id;
      if (/^(zh|ja|ko)\b/i.test(language)) {
        node.className = (node.className ?? '') + ' cjk-spacing';
      }
      // A trailing formatting-only run after a hard break makes docx-preview
      // start the next sheet with a phantom paragraph.
      if (node.children?.some((run) => run.children?.some((child) => child.break === 'page'))) {
        node.children = node.children.filter((run) => run.type !== 'run' || run.children?.length);
      }
      const style = styles.get(node.styleName);
      if (node.keepNext ?? style?.keepNext) {
        node.className = (node.className ?? '') + ' keep-next';
      }
      if (node.keepLines ?? style?.keepLines) {
        node.className = (node.className ?? '') + ' keep-lines';
      }
    }
    if (node.type === 'footnoteReference' || node.type === 'endnoteReference') {
      canReflow = false;
    }
  }
  const sections = [
    body.props,
    ...body.children.map((block) => block.sectionProps).filter(Boolean),
  ];
  if (
    !canReflow ||
    sections.some((section) => !section?.pageSize?.height || section.columns?.numberOfColumns > 1)
  ) {
    restorePageBreaks(body);
  }
}

// Word saves layout breaks inside runs, even at the start of a table cell.
// The library only paginates top-level paragraphs. Lift row boundaries out
// of tables and coalesce the saved break that commonly follows a hard break.
function restorePageBreaks(body: WordNode): void {
  const blocks: WordNode[] = [];
  let atPageStart = true;
  for (const block of body.children) {
    const rows = block.type === 'table' ? block.children : [block];
    let firstRow = 0;
    let groupStart = 0;
    let groupAtPageStart = atPageStart;
    for (const [index, row] of rows.entries()) {
      // Any continuation connects this row to the previous one, including
      // overlapping merges that start in different columns.
      if (
        block.type === 'table' &&
        !row.children.some((cell) => cell.verticalMerge === 'continue')
      ) {
        groupStart = index;
        groupAtPageStart = atPageStart;
      }
      let atStart = true;
      for (const item of descendants(row)) {
        if (item.break === 'lastRenderedPageBreak') {
          if (atStart && !atPageStart && !block.pageBreakBefore) {
            if (block.type === 'table') {
              if (groupAtPageStart) {
                continue;
              }
              if (groupStart > firstRow) {
                blocks.push({...block, children: rows.slice(firstRow, groupStart)});
                firstRow = groupStart;
              }
              groupAtPageStart = true;
              blocks.push({
                type: 'paragraph',
                pageBreakBefore: true,
                className: 'page-start',
                children: [],
              });
            } else {
              block.pageBreakBefore = true;
            }
            atPageStart = true;
          } else if (!atStart && block.type === 'paragraph' && !atPageStart) {
            // docx-preview splits once per paragraph and copies its class to
            // both halves. Preserve an explicit break in preference to a hint.
            if (
              !block.children.some((run) => run.children?.some((child) => child.break === 'page'))
            ) {
              item.break = 'page';
              block.className = (block.className ?? '') + ' docx-saved-split-' + blocks.length;
            }
            atPageStart = true;
          }
        } else if (item.break === 'page') {
          atPageStart = true;
        } else if (item.text || item.type === 'drawing' || item.type === 'tab') {
          atStart = false;
          atPageStart = false;
        }
      }
    }
    blocks.push(firstRow ? {...block, children: rows.slice(firstRow)} : block);
    // docx-preview already ends the page after a paragraph carrying w:sectPr.
    if (block.sectionProps) {
      atPageStart = true;
    }
  }
  body.children = blocks;
}

// docx-preview chooses a single header/footer pair before we know how many
// sheets each section needs. Render the alternatives on temporary sheets so
// their relationships, margins and sanitisation follow the normal path.
function prepareSections(doc: WordDocument) {
  const body = doc.documentPart.body;
  const settings = doc.settingsPart?.settings;
  const alternating = settings?.evenAndOddHeaders;
  const numbering: Map<string, SectionProperties['pageNumber']> = new Map();
  let firstPage = 1;
  if (alternating) {
    settings.evenAndOddHeaders = false;
  }

  // An omitted reference inherits the same variant from the previous section.
  const headers: Map<string, HeaderFooterRef> = new Map();
  const footers: Map<string, HeaderFooterRef> = new Map();
  const blocks: WordNode[] = [];
  let start = 0;
  for (let index = 0; index <= body.children.length; index++) {
    const props = index === body.children.length ? body.props : body.children[index].sectionProps;
    if (!props) {
      continue;
    }
    // The body properties describe the final section. Earlier sections end
    // with a paragraph carrying their own properties.
    if (start === 0) {
      firstPage = props.pageNumber?.start ?? 1;
    }
    // A section may change its number format without restarting the count.
    if (body.children[start] && (start > 0 || props.pageNumber?.format)) {
      const marker = 'docx-section-' + start;
      const block = body.children[start];
      block.className = (block.className ?? '') + ' ' + marker;
      numbering.set(marker, props.pageNumber ?? {});
    }
    for (const ref of props.headerRefs ?? []) {
      headers.set(ref.type, ref);
    }
    for (const ref of props.footerRefs ?? []) {
      footers.set(ref.type, ref);
    }
    const variants: string[] = [];
    if (alternating) {
      variants.push('even');
    }
    if (props.titlePage) {
      variants.push('first');
      props.titlePage = false;
    }
    for (const variant of variants) {
      const header = headers.get(variant);
      const footer = footers.get(variant);
      blocks.push({
        type: 'paragraph',
        className: 'docx-template-' + variant,
        children: [],
        sectionProps: {
          ...props,
          headerRefs: header ? [{...header, type: 'default'}] : [],
          footerRefs: footer ? [{...footer, type: 'default'}] : [],
        },
      });
    }
    props.headerRefs = Array.from(headers.values());
    props.footerRefs = Array.from(footers.values());
    while (start <= index && start < body.children.length) {
      blocks.push(body.children[start++]);
    }
  }
  body.children = blocks;
  return {firstPage, numbering};
}

// A numeric field switch takes precedence over the section's page format.
const fieldFormats = new Map([
  ['ROMAN', 'upperRoman'],
  ['roman', 'lowerRoman'],
  ['ALPHABETIC', 'upperLetter'],
  ['alphabetic', 'lowerLetter'],
  ['Arabic', 'decimal'],
]);

function pageFieldClass(instruction: string): string {
  const name = /^\s*(PAGE|NUMPAGES)\b/i.exec(instruction)?.[1];
  if (!name) {
    return '';
  }
  const field = 'docx-field-' + name.toLowerCase();
  for (const match of instruction.matchAll(/\\\*\s*(\w+)/g)) {
    const format = fieldFormats.get(match[1]);
    if (format) {
      return field + ' docx-format-' + format;
    }
  }
  return field;
}

// Repeated headers/footers otherwise display the cached result (often "1")
// of a PAGE field on every sheet. Leave ordinary numbers and other fields alone.
function markPageFields(root: WordNode): void {
  for (const paragraph of descendants(root)) {
    if (paragraph.type !== 'paragraph') {
      continue;
    }
    let instruction = '';
    let field = '';
    let hasResult = false;
    const runs: WordNode[] = [];
    for (const run of paragraph.children ?? []) {
      for (const node of run.children ?? []) {
        if (node.charType === 'begin') {
          instruction = '';
          field = '';
          hasResult = false;
        } else if (node.type === 'instruction') {
          instruction += node.text;
        } else if (node.charType === 'separate' || node.charType === 'end') {
          field ||= pageFieldClass(instruction);
          instruction = '';
          if (node.charType === 'separate') {
            continue;
          }
          // Some editors save a field instruction without any cached result.
          // docx-preview skips field runs, so give the value its own visible run.
          if (field && !hasResult) {
            runs.push({
              type: 'run',
              className: field,
              cssStyle: run.cssStyle,
              children: [{type: 'text', text: '1'}],
            });
          }
          field = '';
        } else if (field && node.type === 'text' && !run.fieldRun) {
          // A cached value may span several formatted runs. Keep the first
          // run's formatting and discard stale digits up to the field end.
          if (hasResult) {
            node.text = '';
          } else {
            run.className = field;
            hasResult = true;
          }
        }
      }
      runs.push(run);
    }
    paragraph.children = runs;
  }
}

let nextFontId = 0;

async function embeddedFonts(doc: WordDocument) {
  const families: Map<string, string> = new Map();
  const faces: FontFace[] = [];
  if (typeof FontFace !== 'undefined' && document.fonts) {
    for (const font of doc.fontTablePart?.fonts ?? []) {
      const family = 'docx-embedded-' + nextFontId++;
      for (const ref of font.embedFontRefs) {
        try {
          // loadFont deobfuscates the packaged bytes. Never give the browser
          // a CSS source, URL or global family name chosen by a submission.
          const data = await doc.loadFont(ref.id, ref.key);
          const encoded = data?.split(';base64,')[1];
          if (!encoded) {
            continue;
          }
          const binary = atob(encoded);
          const bytes = new Uint8Array(binary.length);
          for (let index = 0; index < bytes.length; index++) {
            bytes[index] = binary.charCodeAt(index);
          }
          const face = new FontFace(family, bytes, {
            weight: ref.type.startsWith('bold') ? 'bold' : 'normal',
            style: ref.type.toLowerCase().includes('italic') ? 'italic' : 'normal',
          });
          await face.load();
          const name = font.name.toLowerCase();
          families.set(name, family);
          // Only alias known bold weights. Even an embedRegular entry may
          // contain a bold face and distort missing medium or light variants.
          const variants = face.weight === 'bold' ? ['bold', 'semibold'] : [];
          for (const variant of variants) {
            const alias = name + ' ' + variant;
            if (!families.has(alias)) {
              families.set(alias, family);
            }
          }
          faces.push(face);
        } catch {
          // A corrupt or unsupported face should fall back to a local font.
        }
      }
    }
  }
  return {families, faces};
}

export async function renderWordDocument(blob: Blob) {
  const options = {
    keepOrigin: true,
    useBase64URL: true,
    renderAltChunks: false,
    ignoreFonts: true,
    ignoreLastRenderedPageBreak: true,
    // Experimental tab stops mutate the DOM on a timer after we measure and scale it.
    experimental: false,
  };
  const doc: WordDocument = await parseAsync(await docxWithLegacyHyperlinks(blob), options);
  const body = doc.documentPart.body;
  restoreFormatting(doc.documentPart, body);
  preparePagination(doc);
  const {firstPage, numbering} = prepareSections(doc);
  for (const part of doc.parts) {
    if (part.rootElement?.type === 'header' || part.rootElement?.type === 'footer') {
      restoreFormatting(part, part.rootElement);
      markPageFields(part.rootElement);
    }
  }

  const [nodes, fonts] = await Promise.all([renderDocument(doc, options), embeddedFonts(doc)]);
  const rendered = document.createElement('div');
  rendered.append(...nodes);
  // Only the second half is a continuation, even when both halves came
  // from the same run. Use the same marker as the measured page breaks.
  const splits: Set<string> = new Set();
  for (const paragraph of rendered.querySelectorAll<HTMLElement>(
    'article > p[class*="docx-saved-split-"]',
  )) {
    const marker = Array.from(paragraph.classList).find((name) =>
      name.startsWith('docx-saved-split-'),
    );
    if (splits.has(marker)) {
      markParagraphContinuation(paragraph);
    }
    splits.add(marker);
    paragraph.classList.remove(marker);
  }
  // A hard break can duplicate the marked block. Only its first sheet restarts.
  for (const [marker, {start, format}] of numbering) {
    const page = rendered.querySelector('article > .' + marker)?.closest('section');
    if (page) {
      page.dataset.pageFormat = format ?? 'decimal';
      if (start != null) {
        page.dataset.pageStart = String(start);
      }
    }
  }
  return {rendered, fonts, firstPage};
}
