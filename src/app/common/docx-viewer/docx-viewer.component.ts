import DOMPurify from 'dompurify';
import {
  AfterViewInit,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  ElementRef,
  Input,
  OnChanges,
  OnDestroy,
  OnInit,
  ViewChild,
  inject,
} from '@angular/core';
import {sanitizeDocxInlineStyles, sanitizeDocxStyles} from './docx-css-sanitizer';
import {VIEWER_STYLES, layoutPages} from './docx-layout';
import {renderWordDocument} from './docx-renderer';

const SEARCH_HIGHLIGHT = 'docx-search';
const CURRENT_SEARCH_HIGHLIGHT = 'docx-search-current';

// Group only fragments produced by pagination. Headers and footers can sit
// between them in the DOM, so each fragment needs its own highlight range.
function groupParagraphs(wrapper: HTMLElement, reading: boolean): HTMLParagraphElement[][] {
  const groups: HTMLParagraphElement[][] = [];
  let body: HTMLParagraphElement[];
  for (const paragraph of wrapper.querySelectorAll('p')) {
    if (paragraph.closest('header, footer')) {
      if (!reading) {
        groups.push([paragraph]);
      }
    } else if (!paragraph.closest('article')) {
      // Page notes may also appear between two halves of a body paragraph.
      groups.push([paragraph]);
    } else if (body && paragraph.classList.contains('continued-paragraph')) {
      body.push(paragraph);
    } else {
      body = [paragraph];
      groups.push(body);
    }
  }
  return groups;
}

// Move the original runs so bookmarks, links and drawings stay live. Keep
// the empty page fragments as insertion points for switching back to paper.
function joinReadingParagraphs(wrapper: HTMLElement): () => void {
  const moved: {fragment: HTMLParagraphElement; nodes: ChildNode[]}[] = [];
  for (const [first, ...rest] of groupParagraphs(wrapper, true)) {
    for (const fragment of rest) {
      const nodes = Array.from(fragment.childNodes);
      first.append(...nodes);
      moved.push({fragment, nodes});
    }
  }
  return () => {
    for (const {fragment, nodes} of moved) {
      fragment.append(...nodes);
    }
  };
}

// Joining paragraphs can move a run to a different sheet. Track the first
// visible character (or the visible point in a photo) through that move.
function readingAnchor(
  pages: HTMLElement[],
  top: number,
  bottom: number,
): (() => number) | undefined {
  const range = document.createRange();
  for (const page of pages) {
    const rect = page.getBoundingClientRect();
    if (rect.bottom <= top || rect.top >= bottom) {
      continue;
    }
    for (const article of page.querySelectorAll('article')) {
      const walker = document.createTreeWalker(
        article,
        NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT,
      );
      for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        if (node instanceof HTMLImageElement) {
          const image = node;
          const box = image.getBoundingClientRect();
          if (box.height && box.bottom > top && box.top < bottom) {
            const fraction = Math.max(0, (top - box.top) / box.height);
            return () => {
              const bounds = image.getBoundingClientRect();
              return bounds.top + bounds.height * fraction;
            };
          }
        }
        if (!(node instanceof Text) || !node.data.trim() || !range.getBoundingClientRect) {
          continue;
        }
        const text = node;
        range.selectNodeContents(text);
        const bounds = range.getBoundingClientRect();
        if (!bounds.height || bounds.bottom <= top || bounds.top >= bottom) {
          continue;
        }
        let offset = 0;
        let end = text.length - 1;
        while (bounds.top < top && offset < end) {
          const mid = Math.floor((offset + end) / 2);
          range.setEnd(text, mid + 1);
          if (range.getBoundingClientRect().bottom <= top) {
            offset = mid + 1;
          } else {
            end = mid;
          }
        }
        // A live range collapses when its text node is reparented.
        return () => {
          range.setStart(text, offset);
          range.setEnd(text, offset + 1);
          return range.getBoundingClientRect().top;
        };
      }
    }
  }
  return undefined;
}

function paragraphMatches(fragments: HTMLParagraphElement[], pattern: RegExp): Range[][] {
  let text = '';
  const runs: {node: Node; offset: number; fragment: HTMLParagraphElement}[] = [];
  for (const fragment of fragments) {
    const walker = document.createTreeWalker(
      fragment,
      NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT,
    );
    let node: Node | null;
    while ((node = walker.nextNode())) {
      if (node instanceof HTMLBRElement) {
        // A manual line break separates words. Formatting runs and page
        // continuations can still be two halves of the same word.
        text += '\n';
      } else if (node instanceof Text && node.data) {
        runs.push({node, offset: text.length, fragment});
        text += node.data;
      }
    }
  }
  const matches: Range[][] = [];
  let index = 0;
  for (const match of text.matchAll(pattern)) {
    const ranges: Range[] = [];
    const end = match.index + match[0].length;
    while (runs[index + 1]?.offset <= match.index) {
      index++;
    }
    while (index < runs.length) {
      const start = runs[index];
      const range = document.createRange();
      range.setStart(start.node, Math.max(0, match.index - start.offset));
      while (runs[index + 1]?.offset < end && runs[index + 1].fragment === start.fragment) {
        index++;
      }
      const last = runs[index];
      range.setEnd(last.node, Math.min(last.node.textContent.length, end - last.offset));
      ranges.push(range);
      if (last.offset + last.node.textContent.length >= end) {
        break;
      }
      index++;
    }
    matches.push(ranges);
  }
  return matches;
}

@Component({
  selector: 'f-docx-viewer',
  templateUrl: './docx-viewer.component.html',
  styleUrls: ['./docx-viewer.component.scss'],
  host: {'class': 'block size-full min-h-0 min-w-0 max-w-full bg-white'},
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class DocxViewerComponent implements AfterViewInit, OnChanges, OnDestroy, OnInit {
  private readonly ZOOM_MIN = 0.25;
  private readonly ZOOM_MAX = 2.5;
  private readonly changeDetector = inject(ChangeDetectorRef);

  @Input() documentBlob?: Blob;
  @ViewChild('documentContainer', {static: true})
  private documentContainer: ElementRef<HTMLElement>;
  @ViewChild('viewport', {static: true}) private viewport: ElementRef<HTMLElement>;
  @ViewChild('searchInput') private searchInput?: ElementRef<HTMLInputElement>;

  public isLoading = false;
  public errorMessage: string | null = null;
  public zoomValue = 1;
  public docxSearchString = '';
  public useReadingView = false;
  public searchOpen = false;

  public pageNumber = 1;
  public pageCount = 0;
  public fitWidth = true;
  public searchMatches: Range[][] = [];
  public searchMatchIndex = -1;

  private renderToken = 0;
  private documentRoot?: ShadowRoot;
  private pages: HTMLElement[] = [];
  private selectedScrollTop?: number;
  private fonts: FontFace[] = [];
  private resizeObserver?: ResizeObserver;
  private paperWidth = 0;
  private wrapper?: HTMLElement;
  private restorePageFragments?: () => void;
  private lastAnchor?: {measure: () => number; scrollTop: number};
  private firstPage = 1;
  private currentSearchMatch: Range[] = [];
  private readonly handleDocumentClick = (event: MouseEvent): void => {
    const link =
      event.target instanceof Element
        ? event.target.closest<HTMLAnchorElement>('a[data-docx-bookmark-id]')
        : null;
    if (!link || !this.documentRoot?.contains(link)) {
      return;
    }

    event.preventDefault();
    const targetId = link.dataset.docxBookmarkId;
    if (targetId) {
      this.documentRoot.getElementById(targetId)?.scrollIntoView({block: 'start'});
    }
  };

  public ngOnInit(): void {
    this.isLoading = !!this.documentBlob;
    this.useReadingView = localStorage.getItem('useReadingDocxViewer') === 'true';
  }

  public ngAfterViewInit(): void {
    this.documentRoot = this.documentContainer.nativeElement.attachShadow({mode: 'open'});
    this.documentRoot.addEventListener('click', this.handleDocumentClick);
    if (typeof ResizeObserver !== 'undefined') {
      this.resizeObserver = new ResizeObserver(() => {
        this.resizeDocument();
        this.changeDetector.markForCheck();
      });
      this.resizeObserver.observe(this.viewport.nativeElement);
    }
    void this.renderDocument();
  }

  public get zoomPercent(): number {
    return Math.round(this.zoomValue * 100);
  }

  public setZoom(value?: number): void {
    this.fitWidth = value === undefined;
    if (!this.fitWidth) {
      this.zoomValue = Math.max(this.ZOOM_MIN, Math.min(this.ZOOM_MAX, value));
    }
    this.resizeDocument();
  }

  public toggleReadingView(): void {
    this.useReadingView = !this.useReadingView;
    localStorage.setItem('useReadingDocxViewer', this.useReadingView.toString());
    this.setZoom();
  }

  private resizeDocument(): void {
    const viewport = this.viewport.nativeElement;
    if (!this.wrapper || !viewport.clientWidth) {
      return;
    }
    // A file stack may mount its cards while they are still hidden. Wait
    // until paper has a measurable width before calculating page breaks.
    if (!this.paperWidth) {
      this.paperWidth = this.wrapper.offsetWidth;
      this.pages = layoutPages(this.documentRoot, this.firstPage);
      this.pageCount = this.pages.length;
    }
    if (!this.paperWidth || !this.pageCount) {
      return;
    }
    const canvas = this.documentContainer.nativeElement;
    const page = this.pages[this.pageNumber - 1];
    const padding = getComputedStyle(viewport);
    const top = viewport.getBoundingClientRect().top + parseFloat(padding.paddingTop);
    const before = page.getBoundingClientRect();
    const progress = (before.top - top) / (before.height || 1);
    const switching = this.wrapper.classList.contains('reading') !== this.useReadingView;
    let anchor: () => number;
    if (switching && viewport.scrollTop > 0) {
      // The same line can begin in a different run after reflow. Reuse the
      // exact character when toggling back without scrolling.
      anchor =
        this.lastAnchor?.scrollTop === viewport.scrollTop
          ? this.lastAnchor.measure
          : readingAnchor(this.pages, top, viewport.getBoundingClientRect().bottom);
    }
    const anchorTop = anchor?.();
    const available = Math.max(
      1,
      viewport.clientWidth - parseFloat(padding.paddingLeft) - parseFloat(padding.paddingRight),
    );
    if (this.fitWidth) {
      this.zoomValue = this.useReadingView
        ? 1
        : Math.min(available / this.paperWidth, this.ZOOM_MAX);
    }

    if (this.useReadingView) {
      this.restorePageFragments ??= joinReadingParagraphs(this.wrapper);
    } else if (this.restorePageFragments) {
      this.restorePageFragments();
      this.restorePageFragments = undefined;
    }
    this.wrapper.classList.toggle('reading', this.useReadingView);
    if (this.useReadingView) {
      canvas.style.width = '100%';
      canvas.style.height = 'auto';
      this.wrapper.style.transform = '';
      this.wrapper.style.zoom = String(this.zoomValue);
    } else {
      // Scale finished sheets as a unit. Changing their CSS width would
      // rewrap every line and move pictures when a split pane is resized.
      this.wrapper.style.zoom = '';
      this.wrapper.style.transform = 'scale(' + this.zoomValue + ')';
      canvas.style.width = Math.ceil(this.paperWidth * this.zoomValue) + 'px';
      canvas.style.height = Math.ceil(this.wrapper.offsetHeight * this.zoomValue) + 'px';
    }
    if (anchor) {
      viewport.scrollTop += anchor() - anchorTop;
      this.lastAnchor = {measure: anchor, scrollTop: viewport.scrollTop};
    } else {
      this.lastAnchor = undefined;
      const rect = page.getBoundingClientRect();
      viewport.scrollTop += rect.top - top - progress * rect.height;
    }
    if (this.fitWidth) {
      viewport.scrollLeft = 0;
    }
  }

  public onScroll(): void {
    const viewport = this.viewport.nativeElement;
    // Several pages can share a clamped scroll position at low zoom. Keep the
    // explicit selection until the user scrolls vertically away from it.
    if (viewport.scrollTop === this.selectedScrollTop) {
      return;
    }
    this.selectedScrollTop = undefined;
    const marker = viewport.getBoundingClientRect().top + Math.min(120, viewport.clientHeight / 3);
    let low = 0;
    let high = this.pages.length - 1;
    while (low < high) {
      const index = Math.floor((low + high) / 2);
      if (this.pages[index].getBoundingClientRect().bottom < marker) {
        low = index + 1;
      } else {
        high = index;
      }
    }
    const atEnd =
      viewport.scrollTop > 0 &&
      viewport.scrollTop + viewport.clientHeight >= viewport.scrollHeight - 1;
    this.pageNumber = atEnd && this.pageCount ? this.pageCount : low + 1;
  }

  public goToPage(value: number): void {
    const target = Math.max(1, Math.min(Math.round(value), this.pageCount));
    const page = this.pages[target - 1];
    if (page) {
      const viewport = this.viewport.nativeElement;
      viewport.scrollTop +=
        page.getBoundingClientRect().top -
        viewport.getBoundingClientRect().top -
        parseFloat(getComputedStyle(viewport).paddingTop);
      this.pageNumber = target;
      this.selectedScrollTop = viewport.scrollTop;
    }
  }

  public openSearch(): void {
    this.searchOpen = true;
    // Focus once the search bar has rendered
    setTimeout(() => this.searchInput?.nativeElement.focus());
  }

  public closeSearch(): void {
    this.docxSearchString = '';
    this.searchDocx('');
    this.searchOpen = false;
  }

  public searchDocx(query: string): void {
    this.clearSearchHighlights();
    this.searchMatches = [];
    this.searchMatchIndex = -1;
    const term = query.trim();
    if (!term || !this.wrapper) {
      return;
    }
    // Word frequently splits one word into multiple runs for formatting,
    // proofing, or edit history. Match across runs within each paragraph.
    const pattern = new RegExp(term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'giu');
    this.searchMatches = groupParagraphs(this.wrapper, this.useReadingView).flatMap((fragments) =>
      paragraphMatches(fragments, pattern),
    );
    const registry = this.highlightRegistry();
    if (registry && this.searchMatches.length > 0) {
      const highlight = registry.get(SEARCH_HIGHLIGHT) ?? new Highlight();
      for (const match of this.searchMatches.flat()) {
        highlight.add(match);
      }
      registry.set(SEARCH_HIGHLIGHT, highlight);
    }

    this.findNextDocxMatch();
  }

  public findNextDocxMatch(direction = 1): void {
    if (this.searchMatches.length === 0) {
      return;
    }

    const registry = this.highlightRegistry();
    for (const range of this.currentSearchMatch) {
      registry?.get(CURRENT_SEARCH_HIGHLIGHT)?.delete(range);
    }

    this.searchMatchIndex =
      (this.searchMatchIndex + direction + this.searchMatches.length) % this.searchMatches.length;
    const match = this.searchMatches[this.searchMatchIndex];
    this.currentSearchMatch = match;
    if (registry) {
      const highlight = registry.get(CURRENT_SEARCH_HIGHLIGHT) ?? new Highlight();
      highlight.priority = 1;
      for (const range of match) {
        highlight.add(range);
      }
      registry.set(CURRENT_SEARCH_HIGHLIGHT, highlight);
    }
    match[0].startContainer.parentElement?.scrollIntoView({block: 'center'});
  }

  public ngOnChanges(): void {
    if (this.documentRoot) {
      void this.renderDocument();
    }
  }

  public ngOnDestroy(): void {
    this.renderToken++;
    this.resizeObserver?.disconnect();
    this.restorePageFragments = undefined;
    this.lastAnchor = undefined;
    this.releaseFonts();
    this.clearSearchHighlights();
    this.documentRoot?.removeEventListener('click', this.handleDocumentClick);
    this.documentRoot?.replaceChildren();
  }

  private highlightRegistry(): HighlightRegistry | null {
    return typeof CSS !== 'undefined' && 'highlights' in CSS && typeof Highlight !== 'undefined'
      ? CSS.highlights
      : null;
  }

  private clearSearchHighlights(): void {
    const registry = this.highlightRegistry();
    if (!registry) {
      return;
    }

    const allMatches = registry.get(SEARCH_HIGHLIGHT);
    for (const match of this.searchMatches.flat()) {
      allMatches?.delete(match);
    }
    if (allMatches?.size === 0) {
      registry.delete(SEARCH_HIGHLIGHT);
    }

    const currentMatch = registry.get(CURRENT_SEARCH_HIGHLIGHT);
    for (const range of this.currentSearchMatch) {
      currentMatch?.delete(range);
    }
    if (currentMatch?.size === 0) {
      registry.delete(CURRENT_SEARCH_HIGHLIGHT);
    }
    this.currentSearchMatch = [];
  }

  private releaseFonts(): void {
    for (const face of this.fonts) {
      document.fonts.delete(face);
    }
    this.fonts = [];
  }

  private findBookmark(href: string, bookmarks: Map<string, HTMLElement>): HTMLElement | undefined {
    const bookmarkName = href.includes('#') ? href.slice(href.lastIndexOf('#') + 1) : '';
    try {
      return bookmarks.get(decodeURIComponent(bookmarkName));
    } catch {
      return undefined;
    }
  }

  private sanitizeLink(
    link: HTMLAnchorElement,
    rendered: HTMLElement,
    bookmarks: Map<string, HTMLElement>,
    pageUrls: URL[],
  ): void {
    const href = link.getAttribute('href')?.trim() ?? '';
    let url: URL;
    try {
      url = new URL(href, document.baseURI);
    } catch {
      link.removeAttribute('href');
      return;
    }

    const bookmark = this.findBookmark(href, bookmarks);
    const isViewerPage = pageUrls.some(
      (page) =>
        url.origin === page.origin && url.pathname === page.pathname && url.search === page.search,
    );
    if (isViewerPage && bookmark && rendered.contains(bookmark)) {
      link.href = `#${encodeURIComponent(bookmark.id)}`;
      link.dataset.docxBookmarkId = bookmark.id;
      link.removeAttribute('target');
    } else if (url.protocol === 'http:' || url.protocol === 'https:') {
      link.href = url.href;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
    } else if (url.protocol !== 'mailto:' && url.protocol !== 'tel:') {
      link.removeAttribute('href');
    }
  }

  private attachRenderedDocument(
    root: ShadowRoot,
    rendered: HTMLElement,
    families: Map<string, string>,
  ): void {
    const bookmarks: Map<string, HTMLElement> = new Map(
      Array.from(rendered.querySelectorAll<HTMLElement>('span[id]')).map((element) => [
        element.id,
        element,
      ]),
    );
    const documentStyles = sanitizeDocxStyles(
      Array.from(rendered.children)
        .filter((element): element is HTMLStyleElement => element.tagName === 'STYLE')
        .map((style) => style.textContent ?? ''),
      families,
    );

    // The document is untrusted. Strip its style elements and sanitize
    // generated CSS separately before attaching anything to the page.
    DOMPurify.sanitize(rendered, {
      IN_PLACE: true,
      FORBID_TAGS: ['style', 'iframe', 'object', 'embed', 'script'],
      SANITIZE_NAMED_PROPS: true,
    });
    sanitizeDocxInlineStyles(rendered, families);
    const pageUrls = [new URL(document.baseURI), new URL(document.URL)];
    for (const link of rendered.querySelectorAll<HTMLAnchorElement>('a[href]')) {
      this.sanitizeLink(link, rendered, bookmarks, pageUrls);
    }

    const viewerStyles = document.createElement('style');
    viewerStyles.textContent = VIEWER_STYLES;
    const safeStyles = documentStyles.map((css) => {
      const style = document.createElement('style');
      style.textContent = css;
      return style;
    });
    root.replaceChildren(...safeStyles, viewerStyles, ...Array.from(rendered.childNodes));
  }

  private async renderDocument(): Promise<void> {
    const root = this.documentRoot;
    if (!root) {
      return;
    }

    const token = ++this.renderToken;
    const documentBlob = this.documentBlob;
    this.clearSearchHighlights();
    this.searchMatches = [];
    this.searchMatchIndex = -1;
    this.releaseFonts();
    this.pages = [];
    this.wrapper = undefined;
    this.restorePageFragments = undefined;
    this.lastAnchor = undefined;
    this.pageCount = 0;
    this.pageNumber = 1;
    this.selectedScrollTop = undefined;
    this.paperWidth = 0;
    this.documentContainer.nativeElement.removeAttribute('style');
    this.viewport.nativeElement.scrollTop = 0;
    this.viewport.nativeElement.scrollLeft = 0;
    root.replaceChildren();
    this.errorMessage = null;

    if (!documentBlob) {
      this.isLoading = false;
      return;
    }

    this.isLoading = true;

    try {
      const {rendered, fonts, firstPage} = await renderWordDocument(documentBlob);
      if (token !== this.renderToken) {
        return;
      }
      this.fonts = fonts.faces;
      for (const face of this.fonts) {
        document.fonts.add(face);
      }
      this.attachRenderedDocument(root, rendered, fonts.families);
      this.firstPage = firstPage;
      this.wrapper = root.querySelector('.docx-wrapper');
      this.resizeDocument();
      if (this.docxSearchString) {
        this.searchDocx(this.docxSearchString);
      }
    } catch {
      if (token === this.renderToken) {
        this.releaseFonts();
        this.wrapper = undefined;
        this.restorePageFragments = undefined;
        this.lastAnchor = undefined;
        this.pages = [];
        this.pageCount = 0;
        root.replaceChildren();
        this.errorMessage =
          'Unable to preview this Word document. Download the original to open it.';
      }
    } finally {
      if (token === this.renderToken) {
        this.isLoading = false;
      }
    }
  }
}
