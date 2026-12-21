// Styles live inside the shadow root so the application theme cannot change
// the paper, default line spacing, or Word's table and image dimensions.
export const VIEWER_STYLES = `
  :host { display: block; margin-inline: auto; }
  .docx-wrapper {
    background: transparent; padding: 0; gap: 16px; width: max-content; transform-origin: top left;
    font: 12pt/normal 'Times New Roman', serif; letter-spacing: normal;
  }
  .docx-wrapper > section.docx {
    margin: 0; background: white; box-shadow: 0 2px 16px rgb(15 23 42 / 12%);
    flex: none; width: 612pt; min-height: 792pt; hyphens: manual;
  }
  .docx > header, .docx > footer { position: relative; }
  .docx > footer { display: flex; flex-direction: column; justify-content: end; }
  .docx article { min-width: 0; }
  .docx:not(:first-of-type) article > :first-child { margin-top: 0; }
  .docx p:empty { min-height: 1lh; }
  /* A manual break before a table needs a final line box of its own. */
  .docx p:has(> span:last-child > br:last-child):has(+ table)::after { content: '\\200b'; }
  .docx p.page-start { display: none; }
  .docx p[class*="docx-num-"]::before {
    display: inline-block; min-width: 1.5em; text-align: left; text-indent: 0;
  }
  .docx p.continued-paragraph::before { content: none; }
  .docx a[href] { cursor: pointer; }
  .docx a[href]:hover { text-decoration: underline; }
  .docx td { overflow-wrap: anywhere; }
  .docx .inline-picture { vertical-align: bottom; max-width: 100%; line-height: 0; }
  .docx p span > div:has(> svg:only-child) { display: inline-block; vertical-align: bottom; }
  .docx-wrapper.reading { width: 100%; gap: 0; }
  .reading > section.docx {
    width: 100% !important; min-height: 0 !important; padding: 0 4% !important;
    box-shadow: none; overflow: visible;
  }
  .reading > section.docx > :is(header, footer) { display: none; }
  .reading table { width: 100% !important; table-layout: fixed !important; margin-inline: 0 !important; }
  .reading :is(col, td, th) { width: auto !important; }
  /* Return anchored photos to the flow when the paper becomes a narrow column.
     Page offsets and the original dimensions remain intact for page view. */
  .reading article :is(.floating-picture, .wrap-top-bottom) {
    display: block !important; position: static !important; width: 100% !important;
    height: auto !important; line-height: 0;
  }
  .reading article :is(.floating-picture, .wrap-top-bottom) > img {
    max-width: 100%; height: auto !important;
  }
  .reading tr.has-floating-picture { height: auto !important; }
  .reading p.continued-paragraph:empty,
  .reading tr:has(> td:only-child > p.continued-paragraph:only-child:empty) { display: none !important; }
  .reading article { column-count: 1 !important; }
  .reading article p { text-align: start; }
  ::highlight(docx-search) { background-color: #ffe066; }
  ::highlight(docx-search-current) { background-color: #ffb74d; }
`;

function preparePictures(root: ShadowRoot): void {
  for (const image of root.querySelectorAll<HTMLImageElement>('p div > img')) {
    const box = image.parentElement;
    if (box.style.width === '0px' && box.style.height === '0px') {
      // wrapNone drawings have offsets from the column and paragraph.
      // Leaving the zero-width box inline adds the preceding text's width.
      const paragraph = box.closest('p');
      paragraph.style.position = 'relative';
      box.style.position = 'absolute';
      box.classList.add('floating-picture');
      continue;
    }

    // docx-preview gives wrapTopAndBottom a full-width alignment box but
    // leaves the image and box height fixed at their paper dimensions.
    if (box.style.width === '100%') {
      box.classList.add('wrap-top-bottom');
      continue;
    }
    const width = parseFloat(box.style.width);
    const height = parseFloat(box.style.height);
    if (!width || !height) {
      continue;
    }
    // Reserve the rotated footprint in the text flow. A CSS transform alone
    // rotates the pixels but leaves the original (often landscape) box in place.
    const angle = Number(/rotate\((-?[\d.]+)deg\)/.exec(image.style.transform)?.[1] ?? 0);
    const swapped = Math.abs(angle % 180) === 90;
    const ratio = swapped ? height / width : width / height;
    box.classList.add('inline-picture');
    if (swapped) {
      box.style.width = box.style.height;
    }
    box.style.height = 'auto';
    box.style.aspectRatio = String(ratio);
    image.style.position = 'absolute';
    image.style.width = (swapped ? 100 / ratio : 100) + '%';
    image.style.height = (swapped ? 100 * ratio : 100) + '%';
    image.style.left = (swapped ? 50 - 50 / ratio : 0) + '%';
    image.style.top = (swapped ? 50 - 50 * ratio : 0) + '%';
  }
}

// Resolve Word offsets only once the anchor and its page are in their final positions.
function positionFloatingPictures(root: ShadowRoot): void {
  for (const image of root.querySelectorAll<HTMLImageElement>('p div.floating-picture > img')) {
    const box = image.parentElement;
    const paragraph = box.closest('p');
    const page = box.closest('section').getBoundingClientRect();
    const anchor = paragraph.getBoundingClientRect();
    const column = box.closest('td, article, header, footer')?.getBoundingClientRect() ?? anchor;
    const horizontal = box.classList.contains('page-x') ? page : column;
    const origin = horizontal.left - anchor.left;
    if (box.classList.contains('align-right')) {
      box.style.left = `calc(${origin + horizontal.width}px - ${image.style.width})`;
    } else if (box.classList.contains('align-center')) {
      box.style.left = `calc(${origin + horizontal.width / 2}px - ${image.style.width} / 2)`;
    } else {
      box.style.left = `calc(${origin}px + ${box.style.left || '0px'})`;
    }
    if (box.classList.contains('page-y')) {
      box.style.top = `calc(${page.top - anchor.top}px + ${box.style.top || '0px'})`;
    }
  }
}

function setLineMetrics(root: ShadowRoot): void {
  if (typeof CanvasRenderingContext2D === 'undefined') {
    return;
  }
  const context = document.createElement('canvas').getContext('2d');
  if (!context) {
    return;
  }
  const heights: Map<string, number> = new Map();
  // Word measures a blank line using the paragraph mark's run formatting.
  // docx-preview applies the document defaults to spans, not to paragraphs.
  const probes = Array.from(root.querySelectorAll('article p:empty'), (paragraph) => {
    const span = document.createElement('span');
    paragraph.append(span);
    return span;
  });
  const measurements = Array.from(root.querySelectorAll('p'), (paragraph) => {
    const style = getComputedStyle(paragraph.querySelector('span:not([id])') ?? paragraph);
    const font = style.fontWeight + ' 100px ' + style.fontFamily;
    const cjk = paragraph.classList.contains('cjk-spacing');
    const key = font + (cjk ? ' cjk' : '');
    if (!heights.has(key)) {
      context.font = font;
      const metrics = context.measureText('Mg');
      const line = (metrics.fontBoundingBoxAscent + metrics.fontBoundingBoxDescent) / 100;
      // Detect substitution by comparing advances with the local fallback
      // stack. A compact substitute loses the requested face's leading,
      // particularly for Chinese, Japanese and Korean paragraph styles.
      const fallback = font.indexOf('"Noto Serif"');
      let spacing = line >= 1.1 ? line : 1.34;
      if (fallback !== -1 && line < 1.2) {
        const sample = 'MgWim 0123';
        const advance = context.measureText(sample).width;
        context.font = style.fontWeight + ' 100px ' + font.slice(fallback);
        if (context.measureText(sample).width === advance) {
          spacing = cjk ? 1.8 : 1.32;
        }
      }
      heights.set(key, spacing);
    }
    return {
      paragraph,
      line: heights.get(key),
      size: style.fontSize,
      normal: getComputedStyle(paragraph).lineHeight === 'normal',
    };
  });
  for (const probe of probes) {
    probe.remove();
  }
  for (const {paragraph, line, size, normal} of measurements) {
    if (!paragraph.hasChildNodes()) {
      paragraph.style.fontSize = size;
    }
    if (normal) {
      paragraph.style.lineHeight = String(Math.max(1.35, line));
    }
    paragraph.style.setProperty('--word-line', String(line));
  }
  // A square-wrapped drawing spanning the column pushes the anchor line
  // below it. An inline drawing replaces the line instead.
  for (const picture of root.querySelectorAll('.wrap-square.inline-picture')) {
    const paragraph = picture.closest('p');
    if (
      paragraph.clientWidth - picture.getBoundingClientRect().width <
      parseFloat(getComputedStyle(paragraph).fontSize)
    ) {
      paragraph.style.paddingBottom = '1lh';
    }
  }
  // Leave room for descenders when a drawing shares a line with text.
  const inline = Array.from(root.querySelectorAll<HTMLElement>('p .inline-picture')).filter(
    (box) => {
      const paragraph = box.closest('p');
      return (
        paragraph.textContent.trim() &&
        box.getBoundingClientRect().left > paragraph.getBoundingClientRect().left
      );
    },
  );
  for (const box of inline) {
    box.style.verticalAlign = 'baseline';
  }
}

// Kept paragraphs and indivisible rows must fit as a unit. Measure the
// whole block so captions, cell padding and side-by-side pictures count.
function fitKeptPictures(first: HTMLElement, last: HTMLElement, height: number): void {
  const fits = () =>
    last.getBoundingClientRect().bottom - first.getBoundingClientRect().top <= height;
  if (fits()) {
    return;
  }
  const blocks =
    first instanceof HTMLTableRowElement && last instanceof HTMLTableRowElement && first !== last
      ? Array.from(first.closest('table').rows).slice(first.rowIndex, last.rowIndex + 1)
      : [first];
  const pictures = blocks.flatMap((block) =>
    Array.from(block.querySelectorAll<HTMLElement>('.inline-picture'), (box) => ({
      box,
      width: box.style.width,
      rect: box.getBoundingClientRect(),
    })),
  );
  if (!pictures.length) {
    return;
  }
  // Find the largest shared height limit without enlarging smaller pictures.
  // If the text or a fixed row height alone overflows, retain the original sizes.
  const resize = (limit: number) => {
    for (const {box, width, rect} of pictures) {
      box.style.width = rect.height > limit ? (rect.width * limit) / rect.height + 'px' : width;
    }
  };
  let low = 0;
  let high = Math.ceil(height);
  while (low < high) {
    const mid = Math.ceil((low + high) / 2);
    resize(mid);
    if (fits()) {
      low = mid;
    } else {
      high = mid - 1;
    }
  }
  resize(low || Infinity);
}

// Every picture has to fit on a fresh sheet, including those that will move
// to continuation rows. Reserve the padding and borders on each fragment.
function fitPictures(block: HTMLElement, height: number): void {
  const excess = block.getBoundingClientRect().height - height;
  if (excess <= 0) {
    return;
  }
  const pictures = block.querySelectorAll<HTMLElement>('.inline-picture');
  let available = height;
  if (block instanceof HTMLTableRowElement) {
    const cell = block.cells[0];
    const style = getComputedStyle(cell);
    available =
      cellBottom(cell, height) -
      (parseFloat(style.paddingTop) || 0) -
      (parseFloat(style.borderTopWidth) || 0);
    // The row can split between paragraphs even when an individual
    // paragraph must keep its caption and drawings together.
    for (const paragraph of cell.querySelectorAll<HTMLElement>(
      'p.keep-lines:has(.inline-picture)',
    )) {
      fitKeptPictures(paragraph, paragraph, available);
    }
  }
  for (const picture of pictures) {
    const paragraph = picture.closest('p');
    if (paragraph?.classList.contains('keep-lines')) {
      continue;
    }
    const rect = picture.getBoundingClientRect();
    let leading = 0;
    if (picture.style.verticalAlign === 'baseline' && paragraph) {
      // Only the shared line needs room for descenders. Other lines and
      // pictures in the same paragraph can flow to a new sheet.
      const line = parseFloat(getComputedStyle(paragraph).lineHeight) || 0;
      leading = Math.min(line, Math.max(0, paragraph.getBoundingClientRect().height - rect.height));
    }
    const limit =
      pictures.length === 1 && !block.textContent.trim()
        ? rect.height - excess - 1
        : available - leading - 1;
    if (limit > 0 && rect.height > limit) {
      picture.style.width = (rect.width * limit) / rect.height + 'px';
    }
  }
}

// Reserve space inside cells. For body anchors, keep Word's text overlap but
// include the bottom of the drawing when deciding where its paragraph fits.
function reserveFloatingPictures(article: HTMLElement, height: number): Map<HTMLElement, number> {
  const extents: Map<HTMLElement, number> = new Map();
  for (const image of article.querySelectorAll<HTMLImageElement>(
    '.floating-picture:not(.page-y) > img',
  )) {
    const cell = image.closest('td');
    if (!cell) {
      const paragraph = image.closest('p');
      const top = paragraph.getBoundingClientRect().top;
      const rect = image.getBoundingClientRect();
      // Preserve the drawing's size where possible. An offset that would
      // push it off even a fresh sheet must give way before we shrink it.
      if (rect.bottom - top > height) {
        const box = image.parentElement;
        const offset = Math.max(0, height - rect.height);
        box.style.top = offset + 'px';
        if (rect.height > height) {
          const scale = height / rect.height;
          image.style.width = image.offsetWidth * scale + 'px';
          image.style.height = image.offsetHeight * scale + 'px';
        }
      }
      const bottom = image.getBoundingClientRect().bottom - top;
      extents.set(paragraph, Math.max(extents.get(paragraph) ?? 0, bottom));
      continue;
    }
    const row = cell.closest('tr');
    const rect = cell.getBoundingClientRect();
    const extent = image.getBoundingClientRect().bottom - rect.top;
    if (extent > rect.height) {
      row.style.height = extent + 'px';
      row.classList.add('has-floating-picture');
    }
  }
  return extents;
}

// Find the first character on the overflowing line, preserving the original
// runs, hyperlinks and bookmarks when extracting the rest of the paragraph.
function textBreak(text: Text, bottom: number): number {
  const range = document.createRange();
  range.selectNodeContents(text);
  if (!range.getClientRects) {
    return text.length;
  }
  const style = getComputedStyle(text.parentElement.closest('p') ?? text.parentElement);
  const line = parseFloat(style.lineHeight);
  const last = Array.from(range.getClientRects()).at(-1);
  if (!last) {
    return text.length;
  }
  // A text range measures the glyphs. Include the leading below the baseline.
  bottom -= Math.max(0, (line || last.height) - last.height) / 2;
  if (last.bottom <= bottom) {
    return text.length;
  }
  let low = 0;
  let high = text.length;
  while (low < high) {
    const mid = Math.floor((low + high) / 2);
    range.setEnd(text, mid + 1);
    if (range.getBoundingClientRect().bottom <= bottom) {
      low = mid + 1;
    } else {
      high = mid;
    }
  }
  return low;
}

// Word normally keeps at least two lines on either side of a break. Use the
// line box only for text paragraphs with regular, measurable line spacing.
function paragraphLimit(paragraph: Element, bottom: number): number {
  if (paragraph.matches('.keep-lines')) {
    return -Infinity;
  }
  if (paragraph.querySelector('img, svg, math') || paragraph.classList.contains('allow-widows')) {
    return bottom;
  }
  const rect = paragraph.getBoundingClientRect();
  const line = parseFloat(getComputedStyle(paragraph).lineHeight);
  if (!line || rect.height <= 0 || rect.bottom <= bottom) {
    return bottom;
  }
  const count = Math.round(rect.height / line);
  const fit = Math.min(count - 2, Math.floor((bottom - rect.top + 1) / line));
  return fit < 2 ? -Infinity : Math.min(bottom, rect.top + (fit + 0.5) * line);
}

function cellBottom(cell: HTMLTableCellElement, bottom: number): number {
  const style = getComputedStyle(cell);
  return (
    bottom - (parseFloat(style.paddingBottom) || 0) - (parseFloat(style.borderBottomWidth) || 0)
  );
}

const atomicContent = '.inline-picture, math, svg';

// Word's direct paragraph formatting becomes inline CSS. Only the original
// fragment should keep the first-line or hanging indent and space before it.
export function markParagraphContinuation(paragraph: HTMLElement): void {
  paragraph.classList.add('continued-paragraph');
  paragraph.style.textIndent = '0';
  paragraph.style.marginTop = '0';
}

// A one-cell row may hold several paragraphs or a sequence of photos in
// one run. Split at an actual line boundary, never through a drawing.
function splitContent(block: HTMLElement, bottom: number): HTMLElement | null {
  const cell = block instanceof HTMLTableRowElement ? block.cells[0] : null;
  if (cell) {
    bottom = cellBottom(cell, bottom);
  }
  const content = cell ?? block;
  const paragraphs = cell ? Array.from(cell.children) : [block];
  const tail = document.createRange();
  tail.selectNodeContents(content);
  let found = false;
  let continued = false;
  for (const paragraph of paragraphs) {
    if (
      paragraph.getBoundingClientRect().bottom <= bottom &&
      (paragraph.classList.contains('keep-lines') || !paragraph.querySelector(atomicContent))
    ) {
      continue;
    }
    const limit = paragraphLimit(
      paragraph,
      cell && !paragraph.querySelector(atomicContent) ? bottom + 1 : bottom,
    );
    if (!cell && limit === -Infinity) {
      return null;
    }
    if (cell && (paragraph.getBoundingClientRect().top >= limit || paragraph.matches('p:empty'))) {
      tail.setStartBefore(paragraph);
      found = true;
      break;
    }
    const walker = document.createTreeWalker(
      paragraph,
      NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT,
      {
        // Measure the entire equation or drawing. Its internal text may be
        // above or below the line, as in the denominator of a fraction.
        acceptNode: (node) =>
          node.parentElement?.matches(atomicContent)
            ? NodeFilter.FILTER_REJECT
            : NodeFilter.FILTER_ACCEPT,
      },
    );
    let node: Node;
    while ((node = walker.nextNode())) {
      if (node instanceof Text) {
        const offset = textBreak(node, limit);
        if (offset === node.length) {
          continue;
        }
        tail.setStart(node, offset);
      } else if (
        node instanceof Element &&
        node.matches(atomicContent + ', br') &&
        node.getBoundingClientRect().bottom > limit
      ) {
        tail.setStartBefore(node);
      } else {
        continue;
      }
      const prefix = document.createRange();
      prefix.selectNodeContents(paragraph);
      prefix.setEnd(tail.startContainer, tail.startOffset);
      const fragment = prefix.cloneContents();
      continued = !!fragment.textContent.trim() || !!fragment.querySelector(atomicContent);
      if (!continued) {
        if (!cell) {
          return null;
        }
        tail.setStartBefore(paragraph);
      }
      found = true;
      break;
    }
    if (found) {
      break;
    }
  }
  if (!found || (tail.startContainer === content && tail.startOffset === 0)) {
    return null;
  }
  const next = block.cloneNode(false) as HTMLElement;
  const destination = cell ? (cell.cloneNode(false) as HTMLTableCellElement) : next;
  if (cell) {
    next.append(destination);
    // A minimum row height applies to the row as a whole, not each fragment.
    block.style.height = 'auto';
    next.style.height = 'auto';
  }
  destination.append(tail.extractContents());
  if (continued) {
    const paragraph = cell ? (destination.firstElementChild as HTMLElement) : destination;
    markParagraphContinuation(paragraph);
    paragraph.removeAttribute('id');
  }
  block.after(next);
  return next;
}

// A break is safe after the last row touched by any overlapping vertical merge.
function pageBlocks(article: HTMLElement): {first: HTMLElement; last: HTMLElement}[] {
  const blocks: {first: HTMLElement; last: HTMLElement}[] = [];
  for (const block of Array.from(article.children) as HTMLElement[]) {
    if (!(block instanceof HTMLTableElement) || !block.rows.length) {
      blocks.push({first: block, last: block});
      continue;
    }
    const rows = Array.from(block.rows);
    let start = 0;
    let end = 0;
    for (const [index, row] of rows.entries()) {
      for (const cell of row.cells) {
        end = Math.max(end, cell.rowSpan ? index + cell.rowSpan - 1 : rows.length - 1);
      }
      if (index >= end || index === rows.length - 1) {
        blocks.push({first: rows[start], last: row});
        start = index + 1;
      }
    }
  }
  return blocks;
}

function splittable(block: HTMLElement): boolean {
  if (block instanceof HTMLParagraphElement) {
    return !block.classList.contains('keep-lines');
  }
  return (
    block instanceof HTMLTableRowElement &&
    block.cells.length === 1 &&
    !block.classList.contains('keep-row') &&
    !block.querySelector('table')
  );
}

// Move the tail as a DOM range. The browser clones the open table/row group
// ancestors. Column widths live outside that range and must follow the rows.
function moveTail(article: HTMLElement, first: HTMLElement): HTMLElement {
  const next = article.cloneNode(false) as HTMLElement;
  const table = first instanceof HTMLTableRowElement ? first.closest('table') : null;
  const boundary = table && table.rows[0] === first ? table : first;
  const tail = document.createRange();
  tail.selectNodeContents(article);
  tail.setStartBefore(boundary);
  next.append(tail.extractContents());
  if (table && boundary !== table) {
    const columns = table.querySelector(':scope > colgroup');
    if (columns) {
      next.firstElementChild.prepend(columns.cloneNode(true));
    }
  }
  return next;
}

// An indented fixed grid can specify the entire text width again. Constrain
// single-column tables before measuring their photos and page breaks.
function fitIndentedTables(article: HTMLElement): void {
  const bounds = article.getBoundingClientRect();
  for (const table of article.querySelectorAll<HTMLTableElement>(':scope > table')) {
    const rect = table.getBoundingClientRect();
    if (
      rect.right > bounds.right + 1 &&
      rect.left > bounds.left &&
      rect.left < bounds.right &&
      table.querySelectorAll('col').length === 1 &&
      !table.querySelector('table')
    ) {
      table.style.width = bounds.right - rect.left + 'px';
      table.querySelector('col').style.width = 'auto';
      for (const cell of table.querySelectorAll<HTMLTableCellElement>('td')) {
        cell.style.width = 'auto';
      }
    }
  }
}

function paginateOverflow(page: HTMLElement): HTMLElement[] {
  const sheets = [page];
  let article = page.querySelector('article');
  if (
    !article ||
    page.querySelectorAll('article').length !== 1 ||
    page.querySelector(':scope > ol') ||
    parseInt(getComputedStyle(article).columnCount) > 1
  ) {
    return sheets;
  }
  const style = getComputedStyle(page);
  const height =
    parseFloat(style.minHeight) - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom);
  if (!(height > 0)) {
    return sheets;
  }
  fitIndentedTables(article);
  const floatingExtents = reserveFloatingPictures(article, height);
  for (const {first: block, last} of pageBlocks(article)) {
    if (
      block instanceof HTMLTableRowElement &&
      block.classList.contains('minimum-row-height') &&
      block.style.height &&
      block.cells.length === 1
    ) {
      // LibreOffice applies the minimum row height to the content area.
      const cell = getComputedStyle(block.cells[0]);
      block.style.height = `calc(${block.style.height} + ${cell.paddingTop} + ${cell.paddingBottom})`;
    }
    if (block !== last || !splittable(block)) {
      fitKeptPictures(block, last, height);
    } else if (block.querySelector('.inline-picture')) {
      fitPictures(block, height);
    }
  }
  // Re-measure the remaining content after each break. First-line indents,
  // table padding and collapsed margins can change on the continuation.
  while (article.offsetHeight > height + 0.5 || floatingExtents.size > 0) {
    const bottom = article.getBoundingClientRect().top + height;
    const blocks = pageBlocks(article);
    let first: HTMLElement;
    const placed: HTMLElement[] = [];
    for (const {first: block, last} of blocks) {
      const rect = block.getBoundingClientRect();
      const blockBottom = Math.max(
        last === block ? rect.bottom : last.getBoundingClientRect().bottom,
        rect.top + (floatingExtents.get(block) ?? 0),
      );
      if (blockBottom <= rect.top) {
        continue;
      }
      if (blockBottom > bottom) {
        if (block.matches('p:empty:not([id], [class*="docx-num-"])')) {
          block.remove();
          continue;
        }
        // A floating image stays with its anchor when the row moves.
        if (
          block === last &&
          splittable(block) &&
          !block.querySelector('.floating-picture:not(.page-y)')
        ) {
          first = splitContent(block, bottom);
        }
        if (!first && placed.length) {
          // Only move a heading when none of the following content fits.
          // Keep the whole chain unless it already starts on a fresh sheet.
          let start = placed.length;
          while (start && placed[start - 1].classList.contains('keep-next')) {
            start--;
          }
          first = start > 0 && start < placed.length ? placed[start] : block;
        }
        if (first) {
          break;
        }
      }
      placed.push(block);
    }
    if (!first) {
      break;
    }
    const next = page.cloneNode(false) as HTMLElement;
    article = moveTail(article, first);
    for (const child of page.children) {
      if (child.matches('article')) {
        next.append(article);
      } else if (child.matches('header, footer')) {
        next.append(child.cloneNode(true));
      }
    }
    sheets.at(-1).after(next);
    sheets.push(next);
  }
  return sheets;
}

function applyHeaderFooter(page: HTMLElement, template: HTMLElement): void {
  const header = template.querySelector(':scope > header');
  const footer = template.querySelector(':scope > footer');
  for (const child of page.querySelectorAll(':scope > header, :scope > footer')) {
    child.remove();
  }
  if (header) {
    page.prepend(header.cloneNode(true));
  }
  if (footer) {
    page.append(footer.cloneNode(true));
  }
}

const romanDigits: [number, string][] = [
  [1000, 'M'],
  [900, 'CM'],
  [500, 'D'],
  [400, 'CD'],
  [100, 'C'],
  [90, 'XC'],
  [50, 'L'],
  [40, 'XL'],
  [10, 'X'],
  [9, 'IX'],
  [5, 'V'],
  [4, 'IV'],
  [1, 'I'],
];

function formatPageField(field: Element, value: number, sectionFormat = 'decimal'): string {
  const prefix = 'docx-format-';
  const override = Array.from(field.classList).find((name) => name.startsWith(prefix));
  const format = override?.slice(prefix.length) ?? sectionFormat;
  if (format === 'none') {
    return '';
  }
  if (format === 'decimalZero') {
    return String(value).padStart(2, '0');
  }
  if (!Number.isSafeInteger(value) || value < 1) {
    return String(value);
  }
  let label = '';
  if ((format === 'lowerRoman' || format === 'upperRoman') && value < 4000) {
    for (const [amount, symbol] of romanDigits) {
      label += symbol.repeat(Math.floor(value / amount));
      value %= amount;
    }
  } else if (format === 'lowerLetter' || format === 'upperLetter') {
    while (value > 0) {
      value--;
      label = String.fromCharCode(65 + (value % 26)) + label;
      value = Math.floor(value / 26);
    }
  } else {
    return String(value);
  }
  return format.startsWith('lower') ? label.toLowerCase() : label;
}

export function layoutPages(root: ShadowRoot, firstPage: number): HTMLElement[] {
  preparePictures(root);
  setLineMetrics(root);
  const pages: HTMLElement[] = [];
  let pageNumber = firstPage;
  let pageFormat = 'decimal';
  let first: HTMLElement;
  let even: HTMLElement;
  for (const page of root.querySelectorAll<HTMLElement>('section.docx')) {
    if (page.querySelector(':scope > article > p.docx-template-even')) {
      even = page;
      page.remove();
      continue;
    }
    if (page.querySelector(':scope > article > p.docx-template-first')) {
      first = page;
      page.remove();
      continue;
    }
    if (page.dataset.pageStart !== undefined) {
      pageNumber = Number(page.dataset.pageStart);
    }
    pageFormat = page.dataset.pageFormat ?? pageFormat;
    for (const sheet of paginateOverflow(page)) {
      const template = first ?? (pageNumber % 2 === 0 ? even : undefined);
      if (template) {
        applyHeaderFooter(sheet, template);
      }
      first = undefined;
      for (const field of sheet.querySelectorAll('.docx-field-page')) {
        field.textContent = formatPageField(field, pageNumber, pageFormat);
      }
      pageNumber++;
      pages.push(sheet);
    }
  }
  for (const [index, page] of pages.entries()) {
    page.setAttribute('aria-label', `Page ${index + 1} of ${pages.length}`);
    for (const field of page.querySelectorAll('.docx-field-numpages')) {
      field.textContent = formatPageField(field, pages.length);
    }
  }
  positionFloatingPictures(root);
  return pages;
}
