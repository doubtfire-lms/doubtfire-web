import JSZip from 'jszip';
import {describe, expect, it, vi} from 'vitest';
import {TestBed} from '@angular/core/testing';
import {FormsModule} from '@angular/forms';
import {MatButtonModule} from '@angular/material/button';
import {MatIconModule} from '@angular/material/icon';
import {MatProgressSpinnerModule} from '@angular/material/progress-spinner';
import {NoopAnimationsModule} from '@angular/platform-browser/animations';
import {sanitizeDocxInlineStyles, sanitizeDocxStyles} from './docx-css-sanitizer';
import {VIEWER_STYLES, layoutPages} from './docx-layout';
import {renderWordDocument} from './docx-renderer';
import {DocxViewerComponent} from './docx-viewer.component';

const relationshipNamespace = 'http://schemas.openxmlformats.org/package/2006/relationships';
const officeRelationshipNamespace =
  'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
const wordNamespace = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main';

function wordPackage(): JSZip {
  const zip = new JSZip();
  zip.file(
    '[Content_Types].xml',
    `<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
      <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
      <Default Extension="xml" ContentType="application/xml"/>
      <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
    </Types>`,
  );
  zip.file(
    '_rels/.rels',
    `<Relationships xmlns="${relationshipNamespace}">
      <Relationship Id="rIdDoc" Type="${officeRelationshipNamespace}/officeDocument" Target="word/document.xml"/>
    </Relationships>`,
  );
  return zip;
}

async function maliciousDocument(): Promise<Blob> {
  const zip = wordPackage();
  zip.file(
    'word/_rels/document.xml.rels',
    `<Relationships xmlns="${relationshipNamespace}">
      <Relationship Id="rIdLink" Type="${officeRelationshipNamespace}/hyperlink" Target="javascript:window.__docx_xss=1" TargetMode="External"/>
      <Relationship Id="rIdSafeLink" Type="${officeRelationshipNamespace}/hyperlink" Target="https://example.org/resource" TargetMode="External"/>
      <Relationship Id="rIdStyles" Type="${officeRelationshipNamespace}/styles" Target="styles.xml"/>
      <Relationship Id="rIdAlt" Type="${officeRelationshipNamespace}/aFChunk" Target="chunk1.html"/>
    </Relationships>`,
  );
  zip.file(
    'word/document.xml',
    `<w:document xmlns:w="${wordNamespace}" xmlns:r="${officeRelationshipNamespace}">
      <w:body>
        <w:p><w:hyperlink r:id="rIdLink"><w:r><w:t>Click marker</w:t></w:r></w:hyperlink></w:p>
        <w:p><w:hyperlink r:id="rIdSafeLink"><w:r><w:t>Safe link</w:t></w:r></w:hyperlink></w:p>
        <w:p>
          <w:r><w:fldChar w:fldCharType="begin"/></w:r>
          <w:r><w:instrText> HYPERLINK "https://example.org/legacy" \\h </w:instrText></w:r>
          <w:r><w:fldChar w:fldCharType="separate"/></w:r>
          <w:r><w:t>Legacy link</w:t></w:r>
          <w:r><w:fldChar w:fldCharType="end"/></w:r>
        </w:p>
        <w:p>
          <w:r><w:fldChar w:fldCharType="begin"/></w:r>
          <w:r><w:instrText> HYPERLINK "javascript:window.__docx_xss=2" </w:instrText></w:r>
          <w:r><w:fldChar w:fldCharType="separate"/></w:r>
          <w:r><w:t>Unsafe field</w:t></w:r>
          <w:r><w:fldChar w:fldCharType="end"/></w:r>
        </w:p>
        <w:p><w:bookmarkStart w:id="1" w:name="Intro"/><w:r><w:t>Introduction</w:t></w:r><w:bookmarkEnd w:id="1"/></w:p>
        <w:p><w:hyperlink w:anchor="Intro"><w:r><w:t>Jump to introduction</w:t></w:r></w:hyperlink></w:p>
        <w:altChunk r:id="rIdAlt"/>
      </w:body>
    </w:document>`,
  );
  zip.file(
    'word/styles.xml',
    `<w:styles xmlns:w="${wordNamespace}">
      <w:docDefaults><w:rPrDefault><w:rPr>
        <w:rFonts w:ascii="x;}body{display:none;background-image:url(https://example.invalid/probe)}span{font-family:y"/>
      </w:rPr></w:rPrDefault></w:docDefaults>
    </w:styles>`,
  );
  zip.file('word/chunk1.html', '<script>window.parent.__docx_altchunk=1</script>');
  return zip.generateAsync({type: 'blob'});
}

describe('Word document layout', () => {
  it.each([
    ['math', '<math><mfrac><mn>1</mn><mn>2</mn></mfrac></math>'],
    ['svg', '<svg><text>A</text><text>B</text></svg>'],
  ])('moves an overflowing %s intact without splitting its internal text', (tag, markup) => {
    const root = document.createElement('div').attachShadow({mode: 'open'});
    root.innerHTML =
      '<section class="docx" style="min-height:100px;padding:0"><article>' +
      '<p>Intro</p><p>Before<span>' +
      markup +
      '</span>After</p></article></section>';
    const article = root.querySelector('article');
    const graphic = article.querySelector(tag);
    Object.defineProperty(article, 'offsetHeight', {value: 130});
    article.firstElementChild.getBoundingClientRect = () => new DOMRect(0, 0, 80, 60);
    article.lastElementChild.getBoundingClientRect = () => new DOMRect(0, 60, 80, 70);
    graphic.getBoundingClientRect = () => new DOMRect(0, 80, 40, 50);
    document.body.append(root.host);
    try {
      const pages = layoutPages(root, 1);
      expect(pages[0].textContent).toBe('IntroBefore');
      expect(pages[1].querySelector(tag)).toBe(graphic);
      expect(pages[1].textContent).toBe(graphic.textContent + 'After');
      expect(root.querySelectorAll(tag)).toHaveLength(1);
    } finally {
      root.host.remove();
    }
  });

  it('moves saved breaks before a connected group of vertical merges only once', async () => {
    const zip = wordPackage();
    zip.file(
      'word/document.xml',
      `<w:document xmlns:w="${wordNamespace}"><w:body><w:tbl>
        <w:tr><w:tc><w:p><w:r><w:t>Intro</w:t></w:r></w:p></w:tc></w:tr>
        <w:tr>
          <w:tc><w:tcPr><w:vMerge w:val="restart"/></w:tcPr><w:p><w:r><w:t>A</w:t></w:r></w:p></w:tc>
          <w:tc><w:p><w:r><w:t>B</w:t></w:r></w:p></w:tc>
        </w:tr>
        <w:tr>
          <w:tc><w:tcPr><w:vMerge/></w:tcPr><w:p/></w:tc>
          <w:tc><w:tcPr><w:vMerge w:val="restart"/></w:tcPr>
            <w:p><w:r><w:lastRenderedPageBreak/><w:t>C</w:t></w:r></w:p>
          </w:tc>
        </w:tr>
        <w:tr>
          <w:tc><w:p><w:r><w:lastRenderedPageBreak/><w:t>D</w:t></w:r></w:p></w:tc>
          <w:tc><w:tcPr><w:vMerge w:val="continue"/></w:tcPr><w:p/></w:tc>
        </w:tr>
      </w:tbl><w:sectPr/></w:body></w:document>`,
    );
    const {rendered} = await renderWordDocument(await zip.generateAsync({type: 'blob'}));
    const pages = rendered.querySelectorAll('article');
    expect(Array.from(pages, (page) => page.textContent)).toEqual(['Intro', 'ABCD']);
    expect(pages[1].querySelectorAll('td[rowspan="2"]')).toHaveLength(2);
    expect(pages[1].querySelectorAll('tr')).toHaveLength(3);
  });

  it('marks only the second half of a saved run split and leaves manual breaks alone', async () => {
    const zip = wordPackage();
    zip.file(
      'word/document.xml',
      `<w:document xmlns:w="${wordNamespace}"><w:body>
        <w:p><w:pPr><w:ind w:firstLine="360"/><w:spacing w:before="240"/></w:pPr>
          <w:r><w:t>One</w:t><w:lastRenderedPageBreak/><w:t>Two</w:t></w:r></w:p>
        <w:p><w:r><w:t>Three</w:t><w:br w:type="page"/><w:t>Four</w:t></w:r></w:p>
        <w:sectPr/>
      </w:body></w:document>`,
    );
    const {rendered} = await renderWordDocument(await zip.generateAsync({type: 'blob'}));
    expect(Array.from(rendered.querySelectorAll('article'), (page) => page.textContent)).toEqual([
      'One',
      'TwoThree',
      'Four',
    ]);
    expect(
      Array.from(rendered.querySelectorAll('p.continued-paragraph'), (p) => p.textContent),
    ).toEqual(['Two']);
    const [first, continuation] = rendered.querySelectorAll<HTMLElement>('article p');
    expect(first.style.textIndent).toBe('18pt');
    expect(first.style.marginTop).toBe('12pt');
    expect(parseFloat(continuation.style.textIndent)).toBe(0);
    expect(parseFloat(continuation.style.marginTop)).toBe(0);
  });

  it('constrains floating pictures only in reading view and preserves their paper dimensions', () => {
    // jsdom only computes styles for stylesheets attached to the document.
    const styles = document.createElement('style');
    styles.textContent = VIEWER_STYLES;
    const wrapper = document.createElement('div');
    wrapper.className = 'docx-wrapper';
    wrapper.innerHTML =
      '<article><div class="floating-picture"><img style="width:582px"></div></article>';
    document.head.append(styles);
    document.body.append(wrapper);
    try {
      const image = wrapper.querySelector('img');
      wrapper.classList.add('reading');
      expect(getComputedStyle(image).maxWidth).toBe('100%');
      expect(getComputedStyle(image.parentElement).position).toBe('static');
      wrapper.classList.remove('reading');
      expect(getComputedStyle(image).maxWidth).not.toBe('100%');
      expect(getComputedStyle(image).width).toBe('582px');
    } finally {
      wrapper.remove();
      styles.remove();
    }
  });

  it('fits top-and-bottom wrapped pictures to the reading column and retains paper sizing', () => {
    const root = document.createElement('div').attachShadow({mode: 'open'});
    root.innerHTML = '<section class="docx"><article><p></p></article></section>';
    // docx-preview creates the drawing box inside a paragraph using DOM APIs.
    const box = document.createElement('div');
    box.style.cssText = 'width:100%;height:300px;text-align:center';
    box.innerHTML = '<img style="width:600px;height:300px">';
    root.querySelector('p').append(box);
    layoutPages(root, 1);
    const styles = document.createElement('style');
    styles.textContent = VIEWER_STYLES;
    const wrapper = document.createElement('div');
    wrapper.append(root.querySelector('section'));
    document.head.append(styles);
    document.body.append(wrapper);
    try {
      const image = box.querySelector('img');
      wrapper.classList.add('reading');
      expect(getComputedStyle(image).maxWidth).toBe('100%');
      wrapper.classList.remove('reading');
      expect(getComputedStyle(image).maxWidth).not.toBe('100%');
      expect(getComputedStyle(image).width).toBe('600px');
      expect(getComputedStyle(image).height).toBe('300px');
      expect(box.style.textAlign).toBe('center');
    } finally {
      wrapper.remove();
      styles.remove();
    }
  });

  it('restarts PAGE at section boundaries and continues numbering across hard breaks', async () => {
    const zip = wordPackage();
    zip.file(
      'word/_rels/document.xml.rels',
      `<Relationships xmlns="${relationshipNamespace}">
        <Relationship Id="footer" Type="${officeRelationshipNamespace}/footer" Target="footer.xml"/>
      </Relationships>`,
    );
    zip.file(
      'word/footer.xml',
      `<w:ftr xmlns:w="${wordNamespace}"><w:p>
        <w:r><w:fldChar w:fldCharType="begin"/></w:r>
        <w:r><w:instrText> PAGE </w:instrText></w:r>
        <w:r><w:fldChar w:fldCharType="end"/></w:r>
      </w:p></w:ftr>`,
    );
    zip.file(
      'word/document.xml',
      `<w:document xmlns:w="${wordNamespace}" xmlns:r="${officeRelationshipNamespace}"><w:body>
        <w:p><w:pPr><w:sectPr>
          <w:footerReference w:type="default" r:id="footer"/><w:pgNumType w:start="5"/>
        </w:sectPr></w:pPr><w:r><w:t>Cover</w:t></w:r></w:p>
        <w:p><w:r><w:t>Chapter</w:t><w:br w:type="page"/><w:t>Continued</w:t></w:r></w:p>
        <w:sectPr><w:pgNumType w:start="1"/></w:sectPr>
      </w:body></w:document>`,
    );
    const {rendered, firstPage} = await renderWordDocument(await zip.generateAsync({type: 'blob'}));
    const root = document.createElement('div').attachShadow({mode: 'open'});
    root.append(rendered);
    const pages = layoutPages(root, firstPage);
    expect(pages.map((page) => page.querySelector('footer').textContent)).toEqual(['5', '1', '2']);
    expect(pages[1].getAttribute('aria-label')).toBe('Page 2 of 3');
  });

  it('replaces all formatted runs in cached PAGE and NUMPAGES values only', async () => {
    const zip = wordPackage();
    zip.file(
      'word/_rels/document.xml.rels',
      `<Relationships xmlns="${relationshipNamespace}">
        <Relationship Id="footer" Type="${officeRelationshipNamespace}/footer" Target="footer.xml"/>
      </Relationships>`,
    );
    const field = (name: string) => `
      <w:r><w:fldChar w:fldCharType="begin"/></w:r>
      <w:r><w:instrText>${name}</w:instrText></w:r>
      <w:r><w:fldChar w:fldCharType="separate"/></w:r>
      <w:r><w:rPr><w:b/></w:rPr><w:t>1</w:t></w:r>
      <w:r><w:rPr><w:i/></w:rPr><w:t>7</w:t></w:r>
      <w:r><w:fldChar w:fldCharType="end"/></w:r>`;
    zip.file(
      'word/footer.xml',
      `<w:ftr xmlns:w="${wordNamespace}"><w:p>
        ${field('PAGE')}<w:r><w:t>/</w:t></w:r>${field('NUMPAGES')}<w:r><w:t> (2026)</w:t></w:r>
      </w:p></w:ftr>`,
    );
    zip.file(
      'word/document.xml',
      `<w:document xmlns:w="${wordNamespace}" xmlns:r="${officeRelationshipNamespace}"><w:body>
        <w:p><w:r><w:t>First</w:t><w:br w:type="page"/><w:t>Second</w:t></w:r></w:p>
        <w:sectPr><w:footerReference w:type="default" r:id="footer"/><w:pgNumType w:start="9"/></w:sectPr>
      </w:body></w:document>`,
    );
    const {rendered, firstPage} = await renderWordDocument(await zip.generateAsync({type: 'blob'}));
    const root = document.createElement('div').attachShadow({mode: 'open'});
    root.append(rendered);
    const pages = layoutPages(root, firstPage);
    expect(pages.map((page) => page.querySelector('footer').textContent)).toEqual([
      '9/2 (2026)',
      '10/2 (2026)',
    ]);
    expect(pages[1].querySelector<HTMLElement>('.docx-field-page').style.fontWeight).toBe('bold');
  });

  it('formats repeated page fields across format changes, hard breaks and restarts', async () => {
    const zip = wordPackage();
    zip.file(
      'word/_rels/document.xml.rels',
      `<Relationships xmlns="${relationshipNamespace}">
        <Relationship Id="footer" Type="${officeRelationshipNamespace}/footer" Target="footer.xml"/>
      </Relationships>`,
    );
    const field = (instruction: string) => `
      <w:r><w:fldChar w:fldCharType="begin"/></w:r>
      <w:r><w:instrText>${instruction}</w:instrText></w:r>
      <w:r><w:fldChar w:fldCharType="separate"/></w:r>
      <w:r><w:t>1</w:t></w:r>
      <w:r><w:fldChar w:fldCharType="end"/></w:r>`;
    zip.file(
      'word/footer.xml',
      `<w:ftr xmlns:w="${wordNamespace}"><w:p>
        ${field('PAGE')}<w:r><w:t>/</w:t></w:r>${field('NUMPAGES')}
        <w:r><w:t>|</w:t></w:r>${field('PAGE \\* ROMAN')}
      </w:p></w:ftr>`,
    );
    zip.file(
      'word/document.xml',
      `<w:document xmlns:w="${wordNamespace}" xmlns:r="${officeRelationshipNamespace}"><w:body>
        <w:p><w:r><w:t>Preface</w:t><w:br w:type="page"/></w:r></w:p>
        <w:p><w:pPr><w:sectPr>
          <w:footerReference w:type="default" r:id="footer"/><w:pgNumType w:start="4" w:fmt="lowerRoman"/>
        </w:sectPr></w:pPr><w:r><w:t>Contents</w:t></w:r></w:p>
        <w:p><w:pPr><w:sectPr><w:pgNumType w:fmt="upperRoman"/></w:sectPr></w:pPr>
          <w:r><w:t>Introduction</w:t></w:r></w:p>
        <w:p><w:r><w:t>Chapter</w:t></w:r></w:p><w:sectPr><w:pgNumType w:start="1"/></w:sectPr>
      </w:body></w:document>`,
    );
    const {rendered, firstPage} = await renderWordDocument(await zip.generateAsync({type: 'blob'}));
    const root = document.createElement('div').attachShadow({mode: 'open'});
    root.append(rendered);
    const pages = layoutPages(root, firstPage);
    expect(pages.map((page) => page.querySelector('footer').textContent)).toEqual([
      'iv/4|IV',
      'v/4|V',
      'VI/4|VI',
      '1/4|I',
    ]);
    expect(pages[3].getAttribute('aria-label')).toBe('Page 4 of 4');
  });

  it('applies letter and padded formats without changing the physical page count', () => {
    const root = document.createElement('div').attachShadow({mode: 'open'});
    root.innerHTML = ['upperLetter', 'lowerLetter', 'decimalZero', 'none']
      .map(
        (format, index) =>
          `<section class="docx" data-page-format="${format}" data-page-start="${index < 2 ? 27 : 3}">
        <article></article><footer><span class="docx-field-page">1</span></footer>
      </section>`,
      )
      .join('');
    const pages = layoutPages(root, 1);
    expect(pages.map((page) => page.querySelector('footer').textContent)).toEqual([
      'AA',
      'aa',
      '03',
      '',
    ]);
  });

  it('moves a body anchor when only the floating photo crosses the page bottom', () => {
    const root = document.createElement('div').attachShadow({mode: 'open'});
    root.innerHTML =
      '<section class="docx" style="min-height:100px;padding:0"><article><p>Intro</p><p>Anchor</p></article></section>';
    const article = root.querySelector('article');
    const anchor = article.lastElementChild;
    const box = document.createElement('div');
    box.style.cssText = 'width:0;height:0;top:4px';
    const image = document.createElement('img');
    box.append(image);
    anchor.append(box);
    Object.defineProperty(article, 'offsetHeight', {value: 90});
    article.firstElementChild.getBoundingClientRect = () => new DOMRect(0, 0, 80, 70);
    anchor.getBoundingClientRect = () => new DOMRect(0, article.contains(anchor) ? 70 : 0, 80, 20);
    image.getBoundingClientRect = () =>
      new DOMRect(0, anchor.getBoundingClientRect().top + 4, 70, 60);
    document.body.append(root.host);
    try {
      const pages = layoutPages(root, 1);
      expect(pages.map((page) => page.textContent)).toEqual(['Intro', 'Anchor']);
      expect(pages[1].querySelector('.floating-picture img')).toBe(image);
    } finally {
      root.host.remove();
    }
  });

  it('breaks a table before overlapping vertical merges and preserves the grid', () => {
    const root = document.createElement('div').attachShadow({mode: 'open'});
    root.innerHTML =
      '<section class="docx" style="min-height:100px;padding:0"><article>' +
      '<table><colgroup><col><col></colgroup><tbody><tr><td>A</td><td>B</td></tr>' +
      '<tr><td rowspan="2">C</td><td>D</td></tr><tr><td rowspan="2">E</td></tr>' +
      '<tr><td>F</td></tr></tbody></table></article></section>';
    const article = root.querySelector('article');
    Object.defineProperty(article, 'offsetHeight', {value: 120});
    article.querySelectorAll('tr').forEach((row, index) => {
      row.getBoundingClientRect = () => new DOMRect(0, index * 30, 80, 30);
    });
    document.body.append(root.host);
    try {
      const pages = layoutPages(root, 1);
      expect(pages.map((page) => page.textContent)).toEqual(['AB', 'CDEF']);
      expect(pages[1].querySelectorAll('td[rowspan="2"]')).toHaveLength(2);
      expect(pages[1].querySelectorAll('col')).toHaveLength(2);
    } finally {
      root.host.remove();
    }
  });

  it('moves chained headings with the following unsplittable paragraph', () => {
    const root = document.createElement('div').attachShadow({mode: 'open'});
    root.innerHTML =
      '<section class="docx" style="min-height:100px;padding:0"><article>' +
      '<p>Intro</p><p class="keep-next">Title</p><p class="keep-next">Subtitle</p>' +
      '<p class="keep-lines">Answer</p></article></section>';
    const article = root.querySelector('article');
    Object.defineProperty(article, 'offsetHeight', {value: 120});
    let top = 0;
    article.querySelectorAll('p').forEach((paragraph, index) => {
      const rect = new DOMRect(0, top, 80, [60, 10, 10, 40][index]);
      paragraph.getBoundingClientRect = () => rect;
      top += rect.height;
    });
    document.body.append(root.host);
    try {
      const pages = layoutPages(root, 1);
      expect(pages.map((page) => page.textContent)).toEqual(['Intro', 'TitleSubtitleAnswer']);
    } finally {
      root.host.remove();
    }
  });

  it('reflows saved breaks on sized sheets, honours hard breaks and fills uncached page fields', async () => {
    const zip = wordPackage();
    zip.file(
      'word/_rels/document.xml.rels',
      `<Relationships xmlns="${relationshipNamespace}">
        <Relationship Id="footer" Type="${officeRelationshipNamespace}/footer" Target="footer1.xml"/>
      </Relationships>`,
    );
    zip.file(
      'word/document.xml',
      `<w:document xmlns:w="${wordNamespace}" xmlns:r="${officeRelationshipNamespace}"><w:body>
        <w:p><w:r><w:t>Cover</w:t><w:br w:type="page"/></w:r></w:p>
        <w:p><w:pPr><w:keepNext/></w:pPr><w:r><w:lastRenderedPageBreak/><w:t>Chapter</w:t></w:r></w:p>
        <w:tbl><w:tr><w:trPr><w:cantSplit/></w:trPr><w:tc><w:p>
          <w:r><w:lastRenderedPageBreak/><w:t>Answer</w:t></w:r>
        </w:p></w:tc></w:tr></w:tbl>
        <w:sectPr><w:footerReference w:type="default" r:id="footer"/><w:pgSz w:w="11909" w:h="16834"/></w:sectPr>
      </w:body></w:document>`,
    );
    zip.file(
      'word/footer1.xml',
      `<w:ftr xmlns:w="${wordNamespace}"><w:p>
        <w:r><w:fldChar w:fldCharType="begin"/></w:r>
        <w:r><w:instrText> PAGE </w:instrText></w:r>
        <w:r><w:fldChar w:fldCharType="separate"/></w:r>
        <w:r><w:fldChar w:fldCharType="end"/></w:r>
        <w:r><w:t>/</w:t></w:r>
        <w:r><w:fldChar w:fldCharType="begin"/></w:r>
        <w:r><w:instrText> NUMPAGES </w:instrText></w:r>
        <w:r><w:fldChar w:fldCharType="end"/></w:r>
      </w:p></w:ftr>`,
    );
    const {rendered, firstPage} = await renderWordDocument(await zip.generateAsync({type: 'blob'}));
    const root = document.createElement('div').attachShadow({mode: 'open'});
    root.append(rendered);
    const pages = layoutPages(root, firstPage);
    expect(pages.map((page) => page.querySelector('article').textContent)).toEqual([
      'Cover',
      'ChapterAnswer',
    ]);
    expect(pages.map((page) => page.querySelector('footer').textContent)).toEqual(['1/2', '2/2']);
    expect(pages[1].querySelector('.keep-next')?.textContent).toBe('Chapter');
    expect(pages[1].querySelector('tr.keep-row')?.textContent).toBe('Answer');
  });

  it('breaks a linked list item at a line boundary and keeps two lines together on the last page', () => {
    const root = document.createElement('div').attachShadow({mode: 'open'});
    root.innerHTML =
      '<section class="docx" style="min-height:100px;padding:0"><article>' +
      '<p>Intro</p><p class="docx-num-1-0" style="line-height:20px;text-indent:-24px;margin-left:48px;margin-top:8px"><a href="#target">abcdefgh</a></p>' +
      '</article></section>';
    const article = root.querySelector('article');
    Object.defineProperty(article, 'offsetHeight', {value: 120});
    article.firstElementChild.getBoundingClientRect = () => new DOMRect(0, 0, 80, 40);
    article.lastElementChild.getBoundingClientRect = () => new DOMRect(0, 40, 80, 80);
    // jsdom has no line layout. Model four two-character lines, three of which
    // would fit on the first sheet if widow control were disabled.
    const createRange = document.createRange.bind(document);
    const ranges = vi.spyOn(document, 'createRange').mockImplementation(() => {
      const range = createRange();
      const lastLine = () => new DOMRect(0, 20 + Math.ceil(range.endOffset / 2) * 20, 80, 20);
      Object.defineProperty(range, 'getClientRects', {value: () => [lastLine()]});
      Object.defineProperty(range, 'getBoundingClientRect', {value: lastLine});
      return range;
    });
    document.body.append(root.host);
    try {
      const pages = layoutPages(root, 1);
      expect(pages.map((page) => page.querySelector('a[href="#target"]').textContent)).toEqual([
        'abcd',
        'efgh',
      ]);
      const continuation = pages[1].querySelector<HTMLElement>('p.continued-paragraph');
      expect(continuation.textContent).toBe('efgh');
      expect(parseFloat(continuation.style.textIndent)).toBe(0);
      expect(parseFloat(continuation.style.marginTop)).toBe(0);
      expect(continuation.style.marginLeft).toBe('48px');
      expect(pages[0].querySelector<HTMLElement>('p.docx-num-1-0').style.textIndent).toBe('-24px');
    } finally {
      root.host.remove();
      ranges.mockRestore();
    }
  });

  it('continues a single-cell answer between paragraphs with its original column widths', () => {
    const root = document.createElement('div').attachShadow({mode: 'open'});
    root.innerHTML =
      '<section class="docx" style="min-height:100px;padding:0"><article>' +
      '<table><colgroup><col style="width:80px"></colgroup><tbody><tr><td>' +
      '<p style="line-height:20px">First</p><p style="line-height:20px">Second</p>' +
      '</td></tr></tbody></table></article></section>';
    Object.defineProperty(root.querySelector('article'), 'offsetHeight', {value: 160});
    root.querySelector('tr').getBoundingClientRect = () => new DOMRect(0, 0, 80, 160);
    const [first, second] = root.querySelectorAll('p');
    first.getBoundingClientRect = () => new DOMRect(0, 0, 80, 100);
    second.getBoundingClientRect = () => new DOMRect(0, 100, 80, 60);
    document.body.append(root.host);
    try {
      const pages = layoutPages(root, 1);
      expect(pages.map((page) => page.querySelector('td').textContent)).toEqual([
        'First',
        'Second',
      ]);
      expect(pages.map((page) => page.querySelector('col').style.width)).toEqual(['80px', '80px']);
      expect(pages[1].querySelector('.continued-paragraph')).toBeNull();
    } finally {
      root.host.remove();
    }
  });

  it('coalesces a saved break with the preceding section boundary', async () => {
    const zip = wordPackage();
    zip.file(
      'word/document.xml',
      `<w:document xmlns:w="${wordNamespace}"><w:body>
        <w:p><w:pPr><w:sectPr/></w:pPr><w:r><w:t>Cover</w:t></w:r></w:p>
        <w:p><w:r><w:lastRenderedPageBreak/><w:t>Chapter</w:t></w:r></w:p>
        <w:p><w:r><w:lastRenderedPageBreak/><w:t>Next</w:t></w:r></w:p>
        <w:sectPr/>
      </w:body></w:document>`,
    );
    const {rendered} = await renderWordDocument(await zip.generateAsync({type: 'blob'}));
    expect(
      Array.from(rendered.querySelectorAll('article'), (article) => article.textContent),
    ).toEqual(['Cover', 'Chapter', 'Next']);
  });

  it('renders tabs without scheduling a second layout after pagination', async () => {
    const zip = wordPackage();
    zip.file(
      'word/document.xml',
      `<w:document xmlns:w="${wordNamespace}"><w:body>
        <w:p><w:r><w:t>Title</w:t><w:tab/><w:t>42</w:t></w:r></w:p>
      </w:body></w:document>`,
    );
    const blob = await zip.generateAsync({type: 'blob'});
    const timer = vi.spyOn(globalThis, 'setTimeout');
    try {
      const {rendered} = await renderWordDocument(blob);
      expect(rendered.querySelector('article').textContent).toMatch(/^Title\s+42$/);
      expect(timer).not.toHaveBeenCalledWith(expect.any(Function), 500);
    } finally {
      timer.mockRestore();
    }
  });

  it('resolves page-relative offsets after moving the anchor onto a new sheet', () => {
    const root = document.createElement('div').attachShadow({mode: 'open'});
    const page = document.createElement('section');
    page.className = 'docx';
    page.style.cssText = 'min-height:100px;padding:0';
    const article = document.createElement('article');
    Object.defineProperty(article, 'offsetHeight', {value: 110});
    const first = document.createElement('p');
    first.textContent = 'First';
    first.getBoundingClientRect = () => new DOMRect(0, 0, 80, 90);
    const anchor = document.createElement('p');
    anchor.getBoundingClientRect = () => new DOMRect(0, article.contains(anchor) ? 90 : 0, 80, 20);
    const picture = document.createElement('div');
    picture.className = 'page-y';
    picture.style.cssText = 'width:0;height:0;top:18px';
    picture.append(document.createElement('img'));
    anchor.append(picture);
    article.append(first, anchor);
    page.append(article);
    root.append(page);
    document.body.append(root.host);
    try {
      const pages = layoutPages(root, 1);
      expect(pages[1].contains(anchor)).toBe(true);
      expect(picture.style.top).toContain('18px');
      expect(picture.style.top).not.toContain('-');
    } finally {
      root.host.remove();
    }
  });

  it('selects first, even and default headers and footers using final page order', async () => {
    const zip = wordPackage();
    const relationships = [
      `<Relationship Id="settings" Type="${officeRelationshipNamespace}/settings" Target="settings.xml"/>`,
    ];
    const references: string[] = [];
    for (const kind of ['header', 'footer']) {
      const tag = kind === 'header' ? 'hdr' : 'ftr';
      for (const type of ['first', 'even', 'default']) {
        const id = kind + type;
        relationships.push(
          `<Relationship Id="${id}" Type="${officeRelationshipNamespace}/${kind}" Target="${id}.xml"/>`,
        );
        references.push(`<w:${kind}Reference w:type="${type}" r:id="${id}"/>`);
        zip.file(
          'word/' + id + '.xml',
          `<w:${tag} xmlns:w="${wordNamespace}"><w:p><w:r><w:t>${id}</w:t></w:r></w:p></w:${tag}>`,
        );
      }
    }
    zip.file(
      'word/settings.xml',
      `<w:settings xmlns:w="${wordNamespace}"><w:evenAndOddHeaders/></w:settings>`,
    );
    zip.file(
      'word/_rels/document.xml.rels',
      `<Relationships xmlns="${relationshipNamespace}">${relationships.join('')}</Relationships>`,
    );
    zip.file(
      'word/document.xml',
      `<w:document xmlns:w="${wordNamespace}" xmlns:r="${officeRelationshipNamespace}"><w:body>
        <w:p><w:r><w:t>One</w:t></w:r></w:p>
        <w:p><w:r><w:t>Two</w:t></w:r></w:p>
        <w:p><w:r><w:lastRenderedPageBreak/><w:t>Three</w:t></w:r></w:p>
        <w:p><w:pPr><w:sectPr>${references.join('')}<w:titlePg/></w:sectPr></w:pPr>
          <w:r><w:t>Four</w:t></w:r></w:p>
        <w:p><w:r><w:lastRenderedPageBreak/><w:t>Five</w:t></w:r></w:p>
        <w:sectPr><w:titlePg/></w:sectPr>
      </w:body></w:document>`,
    );
    const {rendered} = await renderWordDocument(await zip.generateAsync({type: 'blob'}));
    const root = document.createElement('div').attachShadow({mode: 'open'});
    root.append(rendered);
    for (const article of root.querySelectorAll('article')) {
      if (article.children.length === 2) {
        article.parentElement.style.cssText = 'min-height:100px;padding:0';
        Object.defineProperty(article, 'offsetHeight', {value: 160});
        article.firstElementChild.getBoundingClientRect = () => new DOMRect(0, 0, 80, 80);
        article.lastElementChild.getBoundingClientRect = () => new DOMRect(0, 80, 80, 80);
      }
    }
    document.body.append(root.host);
    try {
      const pages = layoutPages(root, 1);
      expect(pages.map((sheet) => sheet.querySelector('article').textContent)).toEqual([
        'One',
        'Two',
        'Three',
        'Four',
        'Five',
      ]);
      for (const kind of ['header', 'footer']) {
        expect(pages.map((sheet) => sheet.querySelector(kind).textContent)).toEqual(
          ['first', 'even', 'default', 'even', 'first'].map((type) => kind + type),
        );
      }
      expect(root.querySelectorAll('section.docx')).toHaveLength(5);
    } finally {
      root.host.remove();
    }
  });

  it.each([
    ['', ''],
    ['flipH="1"', 'scale(-1,1)'],
    ['flipV="true"', 'scale(1,-1)'],
    ['flipH="1" flipV="1"', 'scale(-1,-1)'],
  ])('applies crop, local flips (%s) and rotation in drawing order', async (flags, flip) => {
    const zip = wordPackage();
    zip.file(
      'word/media/image.png',
      'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+a6OoAAAAASUVORK5CYII=',
      {base64: true},
    );
    zip.file(
      'word/_rels/document.xml.rels',
      `<Relationships xmlns="${relationshipNamespace}">
        <Relationship Id="photo" Type="${officeRelationshipNamespace}/image" Target="media/image.png"/>
      </Relationships>`,
    );
    zip.file(
      'word/document.xml',
      `<w:document xmlns:w="${wordNamespace}" xmlns:r="${officeRelationshipNamespace}"
        xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing"
        xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"
        xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main">
        <w:body><w:p><w:r><w:drawing><wp:inline>
          <wp:extent cx="914400" cy="457200"/>
          <a:graphic><a:graphicData><pic:pic>
            <pic:blipFill><a:blip r:embed="photo"/><a:srcRect b="50000"/></pic:blipFill>
            <pic:spPr><a:xfrm rot="5400000" ${flags}><a:ext cx="914400" cy="457200"/></a:xfrm></pic:spPr>
          </pic:pic></a:graphicData></a:graphic>
        </wp:inline></w:drawing></w:r></w:p></w:body>
      </w:document>`,
    );
    const {rendered} = await renderWordDocument(await zip.generateAsync({type: 'blob'}));
    sanitizeDocxInlineStyles(rendered);
    const {style} = rendered.querySelector('img');
    expect(style.clipPath).toContain('50%');
    // CSSOM may serialize equal scale factors as a single argument.
    const transform = style.transform.replaceAll(' ', '').replace('scale(-1)', 'scale(-1,-1)');
    expect(transform).toBe('rotate(90deg)' + flip + 'scale(1,2)translate(0%,25%)');
  });

  it('reserves the floating picture footprint and moves its cell with the anchor', () => {
    const root = document.createElement('div').attachShadow({mode: 'open'});
    root.innerHTML =
      '<section class="docx" style="min-height:100px;padding:0"><article>' +
      '<p>Intro</p><table><tbody><tr><td><p>Anchor</p><p></p></td></tr></tbody></table>' +
      '</article></section>';
    const article = root.querySelector('article');
    const row = root.querySelector('tr');
    const cell = row.cells[0];
    const box = document.createElement('div');
    box.style.cssText = 'width:0;height:0;top:4px';
    const image = document.createElement('img');
    box.append(image);
    cell.firstElementChild.append(box);
    // The floating drawing extends below the blank lines in the cell.
    Object.defineProperty(article, 'offsetHeight', {
      get: () => 70 + row.getBoundingClientRect().height,
    });
    article.firstElementChild.getBoundingClientRect = () => new DOMRect(0, 0, 80, 70);
    row.getBoundingClientRect = () => new DOMRect(0, 70, 80, parseFloat(row.style.height) || 25);
    cell.getBoundingClientRect = row.getBoundingClientRect;
    image.getBoundingClientRect = () => new DOMRect(0, 74, 75, 60);
    document.body.append(root.host);
    try {
      const pages = layoutPages(root, 1);
      expect(pages).toHaveLength(2);
      expect(pages[0].querySelector('table')).toBeNull();
      expect(pages[1].querySelector('.floating-picture img')).toBe(image);
      expect(pages[1].querySelector('tr').style.height).toBe('64px');
    } finally {
      root.host.remove();
    }
  });

  it.each([
    ['paragraph', '<p class="keep-lines">Caption</p>'],
    ['row', '<table><tbody><tr class="keep-row"><td><p>Caption</p></td></tr></tbody></table>'],
  ])('fits stacked drawings and a caption on one page in an unsplittable %s', (_, markup) => {
    const root = document.createElement('div').attachShadow({mode: 'open'});
    root.innerHTML =
      '<section class="docx" style="min-height:100px;padding:0"><article>' +
      markup +
      '</article></section>';
    const block = root.querySelector('.keep-lines, .keep-row');
    const paragraph = root.querySelector('p');
    const pictures = [50, 10].map((width) => {
      const box = document.createElement('div');
      box.className = 'inline-picture';
      box.style.width = width + 'px';
      box.getBoundingClientRect = () => {
        const size = parseFloat(box.style.width);
        return new DOMRect(0, 0, size, size * 2);
      };
      paragraph.append(box);
      return box;
    });
    // Allow 16px for the caption and spacing. Only the taller image needs to shrink.
    block.getBoundingClientRect = () =>
      new DOMRect(
        0,
        0,
        80,
        pictures.reduce((sum, box) => sum + box.getBoundingClientRect().height, 16),
      );
    Object.defineProperty(root.querySelector('article'), 'offsetHeight', {
      get: () => block.getBoundingClientRect().height,
    });
    document.body.append(root.host);
    try {
      const pages = layoutPages(root, 1);
      expect(pages).toHaveLength(1);
      expect(block.getBoundingClientRect().height).toBe(100);
      expect(pictures.map((box) => box.style.width)).toEqual(['32px', '10px']);
      expect(block.textContent).toBe('Caption');
    } finally {
      root.host.remove();
    }
  });

  it('fits a kept picture and caption in a padded cell and moves only the following paragraph', () => {
    const root = document.createElement('div').attachShadow({mode: 'open'});
    root.innerHTML =
      '<section class="docx" style="min-height:100px;padding:0"><article>' +
      '<table><tbody><tr><td style="padding:4px 0;border:0">' +
      '<p class="keep-lines"><span class="inline-picture" style="width:50px"></span>Caption</p>' +
      '<p style="line-height:20px">Next</p></td></tr></tbody></table></article></section>';
    const [caption, next] = root.querySelectorAll('p');
    const picture = caption.querySelector<HTMLElement>('.inline-picture');
    picture.getBoundingClientRect = () => {
      const width = parseFloat(picture.style.width);
      return new DOMRect(0, 4, width, 2 * width);
    };
    caption.getBoundingClientRect = () =>
      new DOMRect(0, 4, 80, picture.getBoundingClientRect().height + 12);
    next.getBoundingClientRect = () =>
      new DOMRect(0, caption.getBoundingClientRect().bottom, 80, 20);
    const row = root.querySelector('tr');
    row.getBoundingClientRect = () =>
      new DOMRect(0, 0, 80, next.getBoundingClientRect().bottom + 4);
    Object.defineProperty(root.querySelector('article'), 'offsetHeight', {
      get: () => row.getBoundingClientRect().height,
    });
    document.body.append(root.host);
    try {
      const pages = layoutPages(root, 1);
      expect(pages.map((page) => page.querySelector('td').textContent)).toEqual([
        'Caption',
        'Next',
      ]);
      expect(pages[0].contains(picture)).toBe(true);
      expect(picture.style.width).toBe('40px');
      expect(caption.getBoundingClientRect().bottom + 4).toBe(100);
    } finally {
      root.host.remove();
    }
  });

  it('retains picture size when a fixed row height alone exceeds the sheet', () => {
    const root = document.createElement('div').attachShadow({mode: 'open'});
    root.innerHTML =
      '<section class="docx" style="min-height:100px;padding:0"><article>' +
      '<table><tbody><tr class="keep-row" style="height:120px"><td><p>' +
      '<span class="inline-picture" style="width:70pt"></span></p></td></tr></tbody></table>' +
      '</article></section>';
    const picture = root.querySelector<HTMLElement>('.inline-picture');
    picture.getBoundingClientRect = () => new DOMRect(0, 0, 93, 80);
    root.querySelector('tr').getBoundingClientRect = () => new DOMRect(0, 0, 100, 120);
    document.body.append(root.host);
    try {
      layoutPages(root, 1);
      expect(picture.style.width).toBe('70pt');
    } finally {
      root.host.remove();
    }
  });

  it('fits a page-sized photo inside the padded cell before splitting stacked pictures', () => {
    const root = document.createElement('div').attachShadow({mode: 'open'});
    root.innerHTML =
      '<section class="docx" style="min-height:100px;padding:0"><article>' +
      '<table><tbody><tr><td style="padding:4px 0;border:0"><p></p></td></tr></tbody></table>' +
      '</article></section>';
    const article = root.querySelector('article');
    const row = root.querySelector('tr');
    const first = document.createElement('div');
    const second = document.createElement('div');
    first.className = second.className = 'inline-picture';
    first.style.width = '50px';
    second.style.width = '40px';
    row.querySelector('p').append(first, second);
    // Simulate two portrait drawings whose heights follow their widths.
    first.getBoundingClientRect = () =>
      new DOMRect(0, 4, parseFloat(first.style.width), 2 * parseFloat(first.style.width));
    second.getBoundingClientRect = () =>
      new DOMRect(0, first.getBoundingClientRect().bottom, 40, 80);
    row.getBoundingClientRect = () =>
      new DOMRect(0, 0, 80, second.getBoundingClientRect().bottom + 4);
    Object.defineProperty(article, 'offsetHeight', {value: 188});
    document.body.append(root.host);
    try {
      const pages = layoutPages(root, 1);
      expect(pages.map((page) => page.querySelectorAll('.inline-picture').length)).toEqual([1, 1]);
      expect(first.getBoundingClientRect().bottom + 4).toBeLessThanOrEqual(100);
      expect(second.style.width).toBe('40px');
    } finally {
      root.host.remove();
    }
  });

  it('applies the default paragraph style to runs and ignores empty runs after a page break', async () => {
    const zip = wordPackage();
    zip.file(
      'word/_rels/document.xml.rels',
      `<Relationships xmlns="${relationshipNamespace}">
      <Relationship Id="styles" Type="${officeRelationshipNamespace}/styles" Target="styles.xml"/>
    </Relationships>`,
    );
    zip.file(
      'word/styles.xml',
      `<w:styles xmlns:w="${wordNamespace}">
      <w:style w:type="paragraph" w:default="1" w:styleId="Body">
        <w:rPr><w:rFonts w:ascii="Example"/><w:lang w:val="zh-CN"/></w:rPr>
      </w:style>
    </w:styles>`,
    );
    zip.file(
      'word/document.xml',
      `<w:document xmlns:w="${wordNamespace}"><w:body>
      <w:p><w:r><w:t>First</w:t><w:br w:type="page"/></w:r><w:r><w:rPr><w:rtl w:val="0"/></w:rPr></w:r></w:p>
      <w:p><w:r><w:t>Second</w:t></w:r></w:p><w:sectPr/>
    </w:body></w:document>`,
    );
    const {rendered} = await renderWordDocument(await zip.generateAsync({type: 'blob'}));
    const pages = rendered.querySelectorAll('article');
    expect(pages).toHaveLength(2);
    expect(pages[1].children).toHaveLength(1);
    expect(pages[1].querySelector('p.docx_body.cjk-spacing')?.textContent).toBe('Second');
  });

  it('inherits pagination through heading styles and honours explicit false overrides', async () => {
    const zip = wordPackage();
    zip.file(
      'word/_rels/document.xml.rels',
      `<Relationships xmlns="${relationshipNamespace}">
        <Relationship Id="styles" Type="${officeRelationshipNamespace}/styles" Target="styles.xml"/>
      </Relationships>`,
    );
    zip.file(
      'word/styles.xml',
      `<w:styles xmlns:w="${wordNamespace}">
        <w:style w:type="paragraph" w:styleId="Custom"><w:basedOn w:val="Heading"/></w:style>
        <w:style w:type="paragraph" w:styleId="Heading"><w:basedOn w:val="Base"/>
          <w:pPr><w:keepLines/></w:pPr></w:style>
        <w:style w:type="paragraph" w:styleId="Base"><w:pPr><w:keepNext/></w:pPr></w:style>
        <w:style w:type="paragraph" w:styleId="Detached"><w:basedOn w:val="Custom"/>
          <w:pPr><w:keepNext w:val="0"/></w:pPr></w:style>
      </w:styles>`,
    );
    zip.file(
      'word/document.xml',
      `<w:document xmlns:w="${wordNamespace}"><w:body>
        <w:p><w:pPr><w:pStyle w:val="Custom"/></w:pPr><w:r><w:t>Heading</w:t></w:r></w:p>
        <w:p><w:pPr><w:pStyle w:val="Detached"/></w:pPr><w:r><w:t>Detached</w:t></w:r></w:p>
        <w:p><w:pPr><w:pStyle w:val="Custom"/><w:keepLines w:val="0"/></w:pPr>
          <w:r><w:t>Override</w:t></w:r></w:p>
      </w:body></w:document>`,
    );
    const {rendered} = await renderWordDocument(await zip.generateAsync({type: 'blob'}));
    const [heading, detached, override] = rendered.querySelectorAll('article p');
    expect(heading.matches('.keep-next.keep-lines')).toBe(true);
    expect(detached.matches('.keep-lines:not(.keep-next)')).toBe(true);
    expect(override.matches('.keep-next:not(.keep-lines)')).toBe(true);
  });

  it('keeps late default style rules below explicit paragraph styles', () => {
    const [css] = sanitizeDocxStyles([
      'p.docx_title { margin-top: 12pt } .docx p, p.docx_normal { margin-top: 0 }',
    ]);
    expect(css).toContain(':where(.docx) p, p.docx_normal');
  });

  it('continues a tall answer cell between photos without adding an empty sheet', () => {
    const root = document.createElement('div').attachShadow({mode: 'open'});
    const page = document.createElement('section');
    page.className = 'docx';
    page.style.cssText = 'min-height:100px;padding:0px';
    const article = document.createElement('article');
    Object.defineProperty(article, 'offsetHeight', {value: 210});
    const table = document.createElement('table');
    const row = table.insertRow();
    Object.defineProperty(row, 'offsetHeight', {value: 190});
    const cell = row.insertCell();
    const paragraph = document.createElement('p');
    paragraph.append('Start');
    for (const top of [0, 95]) {
      const photo = document.createElement('div');
      photo.className = 'inline-picture';
      photo.getBoundingClientRect = () => new DOMRect(0, top, 80, 95);
      paragraph.append(photo);
    }
    paragraph.append('End');
    cell.append(paragraph);
    const spacer = document.createElement('p');
    spacer.getBoundingClientRect = () => new DOMRect(0, 190, 80, 20);
    article.append(table, spacer);
    page.append(article);
    root.append(page);

    // The test DOM does not lay out rows. Measure the original row and the
    // continuation from their contents as the renderer moves the pictures.
    const rows = vi
      .spyOn(HTMLTableRowElement.prototype, 'getBoundingClientRect')
      .mockImplementation(function (this: HTMLTableRowElement) {
        return new DOMRect(
          0,
          this.rowIndex * 95,
          80,
          this.querySelectorAll('.inline-picture').length * 95,
        );
      });
    try {
      // jsdom only computes the page height and padding for a connected host.
      document.body.append(root.host);
      const pages = layoutPages(root, 1);
      expect(pages.map((sheet) => sheet.querySelector('td').textContent)).toEqual(['Start', 'End']);
      expect(pages.map((sheet) => sheet.querySelectorAll('.inline-picture').length)).toEqual([
        1, 1,
      ]);
    } finally {
      root.host.remove();
      rows.mockRestore();
    }
  });

  it('coalesces hard and saved breaks, splits rows and updates repeated page fields', async () => {
    const zip = wordPackage();
    zip.file(
      'word/_rels/document.xml.rels',
      `<Relationships xmlns="${relationshipNamespace}">
        <Relationship Id="footer" Type="${officeRelationshipNamespace}/footer" Target="footer1.xml"/>
      </Relationships>`,
    );
    zip.file(
      'word/document.xml',
      `<w:document xmlns:w="${wordNamespace}" xmlns:r="${officeRelationshipNamespace}">
        <w:body>
          <w:p><w:r><w:t>Cover</w:t><w:br w:type="page"/></w:r></w:p>
          <w:p><w:r><w:lastRenderedPageBreak/><w:t>Chapter</w:t></w:r></w:p>
          <w:tbl>
            <w:tblPr><w:tblInd w:type="dxa" w:w="480"/></w:tblPr>
            <w:tr><w:tc><w:p><w:r><w:t>One</w:t></w:r></w:p></w:tc></w:tr>
            <w:tr><w:tc><w:p><w:r><w:lastRenderedPageBreak/><w:t>Two</w:t></w:r></w:p></w:tc></w:tr>
          </w:tbl>
          <w:sectPr><w:footerReference w:type="default" r:id="footer"/></w:sectPr>
        </w:body>
      </w:document>`,
    );
    zip.file(
      'word/footer1.xml',
      `<w:ftr xmlns:w="${wordNamespace}"><w:p>
        <w:r><w:fldChar w:fldCharType="begin"/></w:r>
        <w:r><w:instrText> PAGE </w:instrText></w:r>
        <w:r><w:fldChar w:fldCharType="separate"/></w:r>
        <w:r><w:t>1</w:t></w:r>
        <w:r><w:fldChar w:fldCharType="end"/></w:r>
      </w:p></w:ftr>`,
    );
    const {rendered, firstPage} = await renderWordDocument(await zip.generateAsync({type: 'blob'}));
    const root = document.createElement('div').attachShadow({mode: 'open'});
    root.append(rendered);
    const pages = layoutPages(root, firstPage);
    expect(pages.map((page) => page.querySelector('article').textContent)).toEqual([
      'Cover',
      'ChapterOne',
      'Two',
    ]);
    expect(pages.map((page) => page.querySelector('footer').textContent)).toEqual(['1', '2', '3']);
    expect(pages[2].querySelector('table').style.marginInlineStart).toBe('24pt');
  });

  it('anchors floating images independently of header text and reserves space for rotated pictures', () => {
    const root = document.createElement('div').attachShadow({mode: 'open'});
    const header = document.createElement('header');
    const paragraph = document.createElement('p');
    paragraph.textContent = 'A long header title';
    const floating = document.createElement('div');
    floating.style.cssText = 'width:0;height:0;left:100pt;top:-6pt';
    floating.append(document.createElement('img'));
    paragraph.append(floating);
    header.append(paragraph);
    const photo = document.createElement('div');
    photo.style.cssText = 'width:400pt;height:300pt';
    const image = document.createElement('img');
    image.style.transform = 'rotate(90deg)';
    photo.append(image);
    const body = document.createElement('p');
    body.append(photo);
    const page = document.createElement('section');
    page.className = 'docx';
    page.append(header, body);
    root.append(page);

    layoutPages(root, 1);
    expect(floating.style.position).toBe('absolute');
    expect(floating.style.top).toBe('-6pt');
    expect(photo.style.width).toBe('300pt');
    const [width, height = 1] = photo.style.aspectRatio.split('/').map(Number);
    expect(width / height).toBe(0.75);
    expect(image.style.transform).toBe('rotate(90deg)');
  });
});

describe('DocxViewerComponent navigation', () => {
  it('keeps the first visible character in place when a continuation moves between sheets', () => {
    TestBed.configureTestingModule({declarations: [DocxViewerComponent]}).overrideComponent(
      DocxViewerComponent,
      {set: {template: '<div #viewport><div #documentContainer></div></div>'}},
    );
    const fixture = TestBed.createComponent(DocxViewerComponent);
    fixture.detectChanges();
    const viewer = fixture.componentInstance;
    const viewport = fixture.nativeElement.firstElementChild as HTMLElement;
    viewport.style.padding = '0';
    Object.defineProperty(viewport, 'clientWidth', {value: 400});
    viewport.getBoundingClientRect = () => new DOMRect(0, 0, 400, 300);
    viewport.scrollTop = 100;
    const wrapper = document.createElement('div');
    wrapper.innerHTML =
      '<section><article><p>Start </p></article></section>' +
      '<section><article><p class="continued-paragraph"><span>FirstSecond</span></p></article></section>';
    viewer['wrapper'] = wrapper;
    viewer['paperWidth'] = 800;
    viewer['pages'] = Array.from(wrapper.querySelectorAll('section'));
    viewer.pageCount = 2;
    viewer.pageNumber = 2;
    viewer['pages'][1].getBoundingClientRect = () => new DOMRect(0, -10, 400, 400);
    const span = wrapper.querySelector('span');
    const createRange = document.createRange.bind(document);
    const ranges = vi.spyOn(document, 'createRange').mockImplementation(() => {
      const range = createRange();
      // The first five characters are above the viewport. Joining the runs
      // rewraps the second line independently of the first.
      range.getBoundingClientRect = () => {
        const joined = !span.closest('.continued-paragraph');
        const first = joined ? 110 : 80;
        const second = joined ? 170 : 110;
        const top = range.startOffset < 5 ? first : second;
        const bottom = (range.endOffset <= 5 ? first : second) + 15;
        return new DOMRect(0, top - viewport.scrollTop, 100, bottom - top);
      };
      return range;
    });
    try {
      viewer.useReadingView = true;
      viewer.setZoom();
      expect(viewport.scrollTop).toBe(160);
      viewer.useReadingView = false;
      viewer.setZoom();
      expect(viewport.scrollTop).toBe(100);
    } finally {
      ranges.mockRestore();
    }
  });

  it('joins multiple page fragments in reading view and restores the same runs on return', () => {
    TestBed.configureTestingModule({declarations: [DocxViewerComponent]}).overrideComponent(
      DocxViewerComponent,
      {set: {template: '<div #viewport><div #documentContainer></div></div>'}},
    );
    const fixture = TestBed.createComponent(DocxViewerComponent);
    fixture.detectChanges();
    const viewer = fixture.componentInstance;
    const viewport = fixture.nativeElement.firstElementChild as HTMLElement;
    viewport.style.padding = '0';
    Object.defineProperty(viewport, 'clientWidth', {value: 400});
    const wrapper = document.createElement('div');
    wrapper.innerHTML =
      '<section><article><p>First </p></article><ol><li><p>Note</p></li></ol></section>' +
      '<section><header><p>Heading</p></header><article><p class="continued-paragraph"><a href="#end">linked</a></p></article></section>' +
      '<section><article><p class="continued-paragraph"> words</p><p>Next</p></article></section>';
    const original = wrapper.innerHTML;
    const link = wrapper.querySelector('a');
    viewer['wrapper'] = wrapper;
    viewer['paperWidth'] = 800;
    viewer['pages'] = Array.from(wrapper.querySelectorAll('section'));
    viewer.pageCount = 3;
    viewer.useReadingView = true;
    viewer.setZoom();
    viewer.setZoom(1.2);
    expect(wrapper.querySelector('article p').textContent).toBe('First linked words');
    expect(wrapper.querySelector('article p a')).toBe(link);
    expect(wrapper.querySelector('ol').textContent).toBe('Note');
    expect(wrapper.querySelector('section:last-child article p:last-child').textContent).toBe(
      'Next',
    );
    viewer.useReadingView = false;
    viewer.setZoom();
    expect(wrapper.innerHTML).toBe(original);
    expect(wrapper.querySelector('.continued-paragraph a')).toBe(link);
  });

  it('keeps manual line breaks as search boundaries and matches formatted runs after them', () => {
    TestBed.configureTestingModule({declarations: [DocxViewerComponent]}).overrideComponent(
      DocxViewerComponent,
      {set: {template: '<div #viewport><div #documentContainer></div></div>'}},
    );
    const fixture = TestBed.createComponent(DocxViewerComponent);
    fixture.detectChanges();
    const viewer = fixture.componentInstance;
    const wrapper = document.createElement('div');
    wrapper.innerHTML =
      '<article><p><span>notes</span><span><br>Then pro</span><b>vide</b></p></article>';
    viewer['wrapper'] = wrapper;
    const [before, after] = wrapper.querySelectorAll('span');
    before.scrollIntoView = after.scrollIntoView = vi.fn();
    viewer.searchDocx('sThen provide');
    expect(viewer.searchMatches).toHaveLength(0);
    viewer.searchDocx('Then provide');
    expect(viewer.searchMatches).toHaveLength(1);
    expect(viewer.searchMatches[0].map(String)).toEqual(['Then provide']);
    expect(viewer.searchMatches[0][0].startContainer).toBe(after.lastChild);
    expect(viewer.searchMatches[0][0].startOffset).toBe(0);
  });

  it('counts a cross-page phrase once and excludes intervening headers and footers', () => {
    TestBed.configureTestingModule({declarations: [DocxViewerComponent]}).overrideComponent(
      DocxViewerComponent,
      {set: {template: '<div #viewport><div #documentContainer></div></div>'}},
    );
    const fixture = TestBed.createComponent(DocxViewerComponent);
    fixture.detectChanges();
    const viewer = fixture.componentInstance;
    const wrapper = document.createElement('div');
    wrapper.innerHTML =
      '<article><p><span>maps </span>to </p></article><footer><p>7</p></footer>' +
      '<header><p>Title</p></header><article><p class="continued-paragraph">communicate the</p>' +
      '<p>maps to </p><p>communicate the</p></article>';
    viewer['wrapper'] = wrapper;
    const scroll = vi.fn();
    wrapper.querySelector('span').scrollIntoView = scroll;
    viewer.searchDocx('maps to communicate the');
    expect(viewer.searchMatches).toHaveLength(1);
    expect(viewer.searchMatches[0].map(String)).toEqual(['maps to ', 'communicate the']);
    expect(scroll).toHaveBeenCalledOnce();
    viewer.closeSearch();
    expect(viewer.searchMatches).toHaveLength(0);
  });

  it('steps through pages sharing the bottom scroll position and resumes tracking manual scroll', () => {
    TestBed.configureTestingModule({declarations: [DocxViewerComponent]}).overrideComponent(
      DocxViewerComponent,
      {set: {template: '<div #viewport><div #documentContainer></div></div>'}},
    );
    const fixture = TestBed.createComponent(DocxViewerComponent);
    fixture.detectChanges();
    const viewer = fixture.componentInstance;
    const viewport = fixture.nativeElement.firstElementChild as HTMLElement;
    viewport.style.padding = '0';
    let scrollTop = 200;
    Object.defineProperties(viewport, {
      clientHeight: {value: 400},
      scrollHeight: {value: 600},
      scrollTop: {
        get: () => scrollTop,
        set: (value: number) => {
          scrollTop = Math.min(200, Math.max(0, value));
        },
      },
    });
    viewer['pages'] = [0, 200, 400].map((top) => {
      const page = document.createElement('section');
      page.getBoundingClientRect = () => new DOMRect(0, top - scrollTop, 100, 200);
      return page;
    });
    viewer.pageCount = 3;
    viewer.onScroll();
    expect(viewer.pageNumber).toBe(3);
    viewer.goToPage(viewer.pageNumber - 1);
    viewer.onScroll();
    expect(viewport.scrollTop).toBe(200);
    expect(viewer.pageNumber).toBe(2);
    viewer.goToPage(viewer.pageNumber - 1);
    expect(viewport.scrollTop).toBe(0);
    expect(viewer.pageNumber).toBe(1);
    viewport.scrollTop = 200;
    viewer.onScroll();
    expect(viewer.pageNumber).toBe(3);
  });
});

describe('DocxViewerComponent security', () => {
  it('preserves list marker spacing and isolates embedded font families', () => {
    const [css] = sanitizeDocxStyles(
      [
        'p::before {content: "●\\9"; font-family: Sample; background: u\\72l(https://example.invalid)}',
      ],
      new Map([['sample', 'docx-embedded-1']]),
    );
    expect(css).toContain('●');
    expect(css).toContain('docx-embedded-1, Sample');
    expect(css).toContain('Sample, "Noto Serif"');
    expect(css).not.toContain('example.invalid');
  });

  it('keeps missing font variants separate from incompatible weights and honours generic families', () => {
    const [fallback] = sanitizeDocxStyles(
      ['p {font-family: "Sample Medium"} code {font-family: monospace}'],
      new Map([['sample', 'docx-embedded-bold']]),
    );
    expect(fallback).toContain('"Sample Medium", "Noto Serif"');
    expect(fallback).not.toContain('docx-embedded-bold');
    expect(fallback).not.toContain('monospace,');
  });

  it('drops resource-loading CSS while preserving ordinary formatting', () => {
    const [css] = sanitizeDocxStyles([
      '.docx { color: red; background-image: url(https://example.invalid/a) }' +
        '@import url(https://example.invalid/b);' +
        '@font-face { font-family: probe; src: url(https://example.invalid/font) }' +
        '.docx p { background-image: image-set("https://example.invalid/c"); ' +
        'font-size: 12pt; cursor: u\\72l(https://example.invalid/d) }',
    ]);
    expect(css).toContain('color: red');
    expect(css).toContain('font-size: 12pt');
    expect(css).not.toContain('example.invalid');
    expect(css).not.toContain('@import');
    expect(css).not.toContain('@font-face');

    const root = document.createElement('div');
    root.innerHTML =
      '<span style="color: red; background-image: url(https://example.invalid/e)">Text</span>';
    sanitizeDocxInlineStyles(root);
    expect(root.querySelector('span')?.getAttribute('style')).toContain('color: red');
    expect(root.querySelector('span')?.getAttribute('style')).not.toContain('example.invalid');
  });

  it('removes active links and HTML while containing document CSS', async () => {
    await TestBed.configureTestingModule({
      declarations: [DocxViewerComponent],
      imports: [
        FormsModule,
        MatButtonModule,
        MatIconModule,
        MatProgressSpinnerModule,
        NoopAnimationsModule,
      ],
    }).compileComponents();

    const fixture = TestBed.createComponent(DocxViewerComponent);
    fixture.componentRef.setInput('documentBlob', await maliciousDocument());
    fixture.detectChanges();

    await vi.waitFor(() => {
      fixture.detectChanges();
      const host = fixture.nativeElement.querySelector(
        '.docx-preview-container > div',
      ) as HTMLElement;
      const root = host.shadowRoot;
      expect(root?.querySelector('a')).toBeTruthy();
      expect(root?.querySelector('a')?.getAttribute('href')).toBeNull();
      const safeLink = [...(root?.querySelectorAll('a') ?? [])].find(
        (link) => link.textContent === 'Safe link',
      );
      expect(safeLink?.href).toBe('https://example.org/resource');
      expect(safeLink?.target).toBe('_blank');
      expect(safeLink?.rel).toBe('noopener noreferrer');
      const legacyLink = [...(root?.querySelectorAll('a') ?? [])].find(
        (link) => link.textContent === 'Legacy link',
      );
      expect(legacyLink?.href).toBe('https://example.org/legacy');
      expect(legacyLink?.target).toBe('_blank');
      expect(root?.textContent).toContain('Unsafe field');
      expect(
        [...(root?.querySelectorAll('a') ?? [])].some(
          (link) => link.textContent === 'Unsafe field',
        ),
      ).toBe(false);
      const bookmark = root?.querySelector<HTMLElement>('span[id$="Intro"]');
      const internalLink = [...(root?.querySelectorAll('a') ?? [])].find(
        (link) => link.textContent === 'Jump to introduction',
      );
      expect(bookmark).toBeTruthy();
      expect(internalLink?.dataset.docxBookmarkId).toBe(bookmark?.id);
      expect(internalLink?.getAttribute('href')).toBe(`#${encodeURIComponent(bookmark?.id ?? '')}`);
      expect(root?.querySelector('iframe')).toBeNull();
      expect(
        [...(root?.querySelectorAll('style') ?? [])].some((style) =>
          /body\s*\{\s*display:\s*none/.test(style.textContent ?? ''),
        ),
      ).toBe(true);
      expect(root?.textContent).not.toContain('example.invalid');
      expect(getComputedStyle(document.body).display).not.toBe('none');
    });

    const root = (
      fixture.nativeElement.querySelector('.docx-preview-container > div') as HTMLElement
    ).shadowRoot;
    const bookmark = root?.querySelector<HTMLElement>('span[id$="Intro"]');
    const internalLink = [...(root?.querySelectorAll('a') ?? [])].find(
      (link) => link.textContent === 'Jump to introduction',
    );
    const scrollIntoView = vi.fn();
    if (bookmark) {
      bookmark.scrollIntoView = scrollIntoView;
    }
    internalLink?.click();
    expect(scrollIntoView).toHaveBeenCalledOnce();
  });
});
