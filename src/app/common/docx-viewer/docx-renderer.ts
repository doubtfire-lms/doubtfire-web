import {parseAsync, renderDocument} from 'docx-preview';
import {docxWithLegacyHyperlinks} from './docx-legacy-hyperlinks';

// docx-preview publishes WordDocument as any. Keep the subset of its intermediate
// representation we use here, separate from the viewer and the sanitised DOM.
interface WordNode {
  type: string;
  children?: WordNode[];
  break?: string;
  pageBreakBefore?: boolean;
  className?: string;
  text?: string;
  charType?: string;
  cssStyle?: Record<string, string>;
  src?: string;
  srcRect?: number[];
}

interface WordPart {
  rootElement?: WordNode;
  _xmlDocument?: XMLDocument;
}

interface WordDocument {
  documentPart: WordPart & {body: WordNode & {props?: {pageNumber?: {start?: number}}}};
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
  if (width <= 0 || height <= 0 || (left === right && top === bottom)) {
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
    if (node.type === 'image') {
      alignCrop(node);
    }
    if (node.type !== 'drawing') {
      continue;
    }
    const image = node.children?.find((child) => child.type === 'image');
    const drawing = pictures.get(image?.src)?.shift();
    if (!drawing) {
      continue;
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
    if (vertical?.getAttribute('relativeFrom') === 'page') {
      node.className = (node.className ?? '') + ' page-y';
    }
    const align = horizontal?.querySelector('align')?.textContent;
    if (align === 'right' || align === 'center') {
      node.className = (node.className ?? '') + ' align-' + align;
    }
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
    for (const [index, row] of rows.entries()) {
      let atStart = true;
      let run: WordNode;
      for (const item of descendants(row)) {
        if (item.type === 'run') {
          run = item;
        }
        if (item.break === 'lastRenderedPageBreak') {
          if (atStart && !atPageStart && !block.pageBreakBefore) {
            if (block.type === 'table') {
              if (index > firstRow) {
                blocks.push({...block, children: rows.slice(firstRow, index)});
                firstRow = index;
              }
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
            item.break = 'page';
            if (run) {
              run.className = 'continued-run';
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
  }
  body.children = blocks;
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
    for (const run of paragraph.children ?? []) {
      for (const node of run.children ?? []) {
        if (node.charType === 'begin') {
          instruction = '';
        } else if (node.type === 'instruction') {
          instruction += node.text;
        } else if (node.charType === 'separate') {
          field = /^\s*(PAGE|NUMPAGES)\b/i.exec(instruction)?.[1].toLowerCase() ?? '';
        } else if (node.charType === 'end') {
          field = '';
        } else if (field && node.type === 'text') {
          run.className = 'docx-field-' + field;
          field = '';
        }
      }
    }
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
          families.set(font.name.toLowerCase(), family);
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
    experimental: true,
  };
  const doc: WordDocument = await parseAsync(await docxWithLegacyHyperlinks(blob), options);
  const body = doc.documentPart.body;
  restoreFormatting(doc.documentPart, body);
  restorePageBreaks(body);
  for (const part of doc.parts) {
    if (part.rootElement?.type === 'header' || part.rootElement?.type === 'footer') {
      restoreFormatting(part, part.rootElement);
      markPageFields(part.rootElement);
    }
  }

  const [nodes, fonts] = await Promise.all([renderDocument(doc, options), embeddedFonts(doc)]);
  const rendered = document.createElement('div');
  rendered.append(...nodes);
  return {rendered, fonts, firstPage: body.props?.pageNumber?.start ?? 1};
}
