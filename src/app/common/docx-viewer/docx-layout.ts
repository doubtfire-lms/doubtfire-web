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
  .docx article > :first-child { margin-top: 0; }
  .docx p:empty { min-height: 1lh; }
  .docx p.page-start { display: none; }
  .docx p[class*="docx-num-"]::before {
    display: inline-block; min-width: 1.5em; text-align: left; text-indent: 0;
  }
  .docx p:has(> .continued-run:first-child) { margin-top: 0; text-indent: 0; }
  .docx p:has(> .continued-run:first-child)::before { content: none; }
  .docx a[href] { cursor: pointer; }
  .docx a[href]:hover { text-decoration: underline; }
  .docx td { overflow-wrap: anywhere; }
  .docx .inline-picture { vertical-align: bottom; max-width: 100%; line-height: 0; }
  .docx-wrapper.reading { width: 100%; gap: 0; }
  .reading > section.docx {
    width: 100% !important; min-height: 0 !important; padding: 0 4% !important;
    box-shadow: none; overflow: visible;
  }
  .reading > section.docx > :is(header, footer) { display: none; }
  .reading table { width: 100% !important; table-layout: fixed !important; margin-inline: 0 !important; }
  .reading :is(col, td, th) { width: auto !important; }
  .reading article { column-count: 1 !important; }
  .reading article p { text-align: start; }
  ::highlight(docx-search) { background-color: #ffe066; }
  ::highlight(docx-search-current) { background-color: #ffb74d; }
`;

function positionPictures(root: ShadowRoot): void {
  for (const image of root.querySelectorAll<HTMLImageElement>('p div > img')) {
    const box = image.parentElement;
    if (box.style.width === '0px' && box.style.height === '0px') {
      // wrapNone drawings have offsets from the column and paragraph.
      // Leaving the zero-width box inline adds the preceding text's width.
      const paragraph = box.closest('p');
      paragraph.style.position = 'relative';
      box.style.position = 'absolute';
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
      continue;
    }

    const width = parseFloat(box.style.width);
    const height = parseFloat(box.style.height);
    if (!width || !height || box.style.width === '100%') {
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

function setLineMetrics(root: ShadowRoot): void {
  if (typeof CanvasRenderingContext2D === 'undefined') {
    return;
  }
  const context = document.createElement('canvas').getContext('2d');
  if (!context) {
    return;
  }
  const heights: Map<string, number> = new Map();
  const measurements = Array.from(root.querySelectorAll('p'), (paragraph) => {
    const style = getComputedStyle(paragraph.querySelector('span:not([id])') ?? paragraph);
    const font = style.fontWeight + ' 100px ' + style.fontFamily;
    if (!heights.has(font)) {
      context.font = font;
      const metrics = context.measureText('Mg');
      const line = (metrics.fontBoundingBoxAscent + metrics.fontBoundingBoxDescent) / 100;
      heights.set(font, line || 1.2);
    }
    return {paragraph, line: heights.get(font)};
  });
  for (const {paragraph, line} of measurements) {
    paragraph.style.setProperty('--word-line', String(line));
  }
}

// A single answer cell can contain several pages of scans, even within one
// run. Split only between stacked pictures. Leave multi-column rows intact.
function splitPictureRow(row: HTMLTableRowElement, height: number): void {
  const cell = row.cells[0];
  if (row.cells.length !== 1 || cell.querySelector('table') || row.offsetHeight <= height) {
    return;
  }
  const pictures = Array.from(cell.querySelectorAll('.inline-picture'));
  if (pictures.length < 2) {
    return;
  }

  const rects = pictures.map((picture) => picture.getBoundingClientRect());
  const bounds = row.getBoundingClientRect();
  const padding = bounds.bottom - rects.at(-1).bottom;
  let start = bounds.top;
  const breaks: Element[] = [];
  for (let i = 1; i < pictures.length; i++) {
    const rect = rects[i];
    if (rect.top >= rects[i - 1].bottom - 1 && rect.bottom + padding - start > height) {
      breaks.push(pictures[i]);
      start = rect.top - (rects[0].top - bounds.top);
    }
  }

  for (let first of breaks.reverse()) {
    while (first.parentElement !== cell && !first.previousSibling) {
      first = first.parentElement;
    }
    const tail = document.createRange();
    tail.selectNodeContents(cell);
    tail.setStartBefore(first);
    const next = row.cloneNode(false) as HTMLTableRowElement;
    const continuation = cell.cloneNode(false) as HTMLTableCellElement;
    continuation.append(tail.extractContents());
    next.append(continuation);
    row.after(next);
  }
}

// If a single picture fills the sheet, leave room for its cell padding and
// surrounding text. The picture box already preserves the rotated aspect ratio.
function fitPicture(block: Element, height: number): void {
  const excess = block.getBoundingClientRect().height - height;
  if (excess <= 0) {
    return;
  }
  const pictures = block.querySelectorAll<HTMLElement>('.inline-picture');
  if (pictures.length !== 1) {
    return;
  }
  const rect = pictures[0].getBoundingClientRect();
  const available = rect.height - excess - 1;
  if (available > 0) {
    pictures[0].style.width = (rect.width * available) / rect.height + 'px';
  }
}

// Some producers don't save any automatic breaks. Use measured blocks to
// paginate those long sections, keeping ordinary table rows together.
function paginateOverflow(page: HTMLElement): void {
  const article = page.querySelector('article');
  if (
    !article ||
    page.querySelectorAll('article').length !== 1 ||
    page.querySelector(':scope > ol')
  ) {
    return;
  }
  const style = getComputedStyle(page);
  const height =
    parseFloat(style.minHeight) - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom);
  if (!height || article.offsetHeight <= height + 2) {
    return;
  }

  const blocks = Array.from(article.children).flatMap((block) => {
    // Don't break through a vertical merge. Word's saved boundaries are
    // handled earlier, before rendering the table.
    if (block instanceof HTMLTableElement && !block.querySelector('[rowspan]')) {
      for (const row of Array.from(block.rows)) {
        splitPictureRow(row, height);
      }
      for (const row of block.rows) {
        if (row.cells.length === 1) {
          fitPicture(row, height);
        }
      }
      if (block.rows.length > 1) {
        return Array.from(block.rows, (row) => ({element: row as Element, table: block}));
      }
    } else if (block instanceof HTMLParagraphElement) {
      fitPicture(block, height);
    }
    return [{element: block, table: null}];
  });
  const boundaries = blocks.map(({element}) => element.getBoundingClientRect());
  let start = article.getBoundingClientRect().top;
  let current = page;
  let container = article;
  let currentTable: HTMLTableElement;
  let hasContent = false;
  for (let index = 0; index < blocks.length; index++) {
    const {element, table} = blocks[index];
    const rect = boundaries[index];
    if (hasContent && rect.bottom - start > height + 2 && rect.height > 0) {
      // An empty spacer spilling over the bottom should not create a sheet.
      if (element.matches('p:empty:not([id], [class*="docx-num-"])')) {
        element.remove();
        continue;
      }
      const next = page.cloneNode(false) as HTMLElement;
      container = article.cloneNode(false) as HTMLElement;
      for (const child of page.children) {
        if (child === article) {
          next.append(container);
        } else if (child.matches('header, footer')) {
          next.append(child.cloneNode(true));
        }
      }
      current.after(next);
      current = next;
      start = rect.top;
    }
    hasContent ||= rect.height > 0;
    if (!table) {
      if (container !== article) {
        container.append(element);
      }
    } else if (element === table.rows[0]) {
      currentTable = table;
      if (container !== article) {
        container.append(table);
      }
    } else {
      if (currentTable.parentElement !== container) {
        currentTable = table.cloneNode(false) as HTMLTableElement;
        for (const columns of table.querySelectorAll(':scope > colgroup')) {
          currentTable.append(columns.cloneNode(true));
        }
        container.append(currentTable);
      }
      if (currentTable !== table) {
        currentTable.append(element);
      }
    }
  }
}

export function layoutPages(root: ShadowRoot, firstPage: number): HTMLElement[] {
  positionPictures(root);
  setLineMetrics(root);
  for (const page of root.querySelectorAll<HTMLElement>('section.docx')) {
    paginateOverflow(page);
  }
  const pages = Array.from(root.querySelectorAll<HTMLElement>('section.docx'));
  for (const [index, page] of pages.entries()) {
    page.setAttribute('aria-label', `Page ${index + 1} of ${pages.length}`);
    for (const field of page.querySelectorAll('.docx-field-page')) {
      field.textContent = String(firstPage + index);
    }
    for (const field of page.querySelectorAll('.docx-field-numpages')) {
      field.textContent = String(pages.length);
    }
  }
  return pages;
}
