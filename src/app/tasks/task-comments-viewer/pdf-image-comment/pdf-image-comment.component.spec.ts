import {afterEach, describe, expect, it, vi} from 'vitest';
import {ElementRef} from '@angular/core';
import {TaskComment} from 'src/app/api/models/doubtfire-model';
import {FileDownloaderService} from 'src/app/common/file-downloader/file-downloader.service';
import {CommentsModalService} from 'src/app/common/modals/comments-modal/comments-modal.service';
import {AlertService} from 'src/app/common/services/alert.service';
import {PdfImageCommentComponent} from './pdf-image-comment.component';

describe('PdfImageCommentComponent', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('downloads an image only after its preview reaches the buffered scroll area', () => {
    const scrollContainer = document.createElement('div');
    scrollContainer.className = 'comments-body';
    const host = document.createElement('pdf-image-comment');
    const preview = document.createElement('div');
    scrollContainer.appendChild(host);
    host.appendChild(preview);

    let onIntersection: IntersectionObserverCallback;
    let observedOptions: IntersectionObserverInit;
    let observerCount = 0;
    const observe = vi.fn();
    const disconnect = vi.fn();
    class MockIntersectionObserver {
      constructor(callback: IntersectionObserverCallback, options: IntersectionObserverInit) {
        onIntersection = callback;
        observedOptions = options;
        observerCount += 1;
      }

      observe = observe;
      disconnect = disconnect;
    }
    vi.stubGlobal('IntersectionObserver', MockIntersectionObserver);

    const downloadBlob = vi.fn();
    const releaseBlob = vi.fn();
    const show = vi.fn();
    const component = new PdfImageCommentComponent(
      new ElementRef(host),
      {error: vi.fn()} as unknown as AlertService,
      {show} as unknown as CommentsModalService,
      {downloadBlob, releaseBlob} as unknown as FileDownloaderService,
    );
    component.comment = {
      commentType: 'image',
      attachmentUrl: '/comments/1?as_attachment=false',
    } as TaskComment;
    component.imagePreview = new ElementRef(preview);
    component.ngAfterViewInit();

    expect(observerCount).toBe(0);
    expect(downloadBlob).not.toHaveBeenCalled();

    component.previewEnabled = true;
    component.ngOnChanges();
    expect(observerCount).toBe(1);
    expect(observedOptions).toEqual({
      root: scrollContainer,
      rootMargin: '400px 0px',
    });
    expect(observe).toHaveBeenCalledWith(preview);

    onIntersection(
      [{isIntersecting: false} as IntersectionObserverEntry],
      {} as IntersectionObserver,
    );
    expect(downloadBlob).not.toHaveBeenCalled();

    onIntersection(
      [{isIntersecting: true} as IntersectionObserverEntry],
      {} as IntersectionObserver,
    );
    expect(downloadBlob).toHaveBeenCalledOnce();
    expect(disconnect).toHaveBeenCalled();

    component.openCommentsModal();
    expect(downloadBlob).toHaveBeenCalledOnce();

    downloadBlob.mock.calls[0][1]('blob:preview');
    expect(show).toHaveBeenCalledWith('blob:preview', component.comment);

    component.ngOnDestroy();
    expect(releaseBlob).toHaveBeenCalledWith('blob:preview');
  });
});
