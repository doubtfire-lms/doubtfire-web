import {FileDownloaderService} from 'src/app/common/file-downloader/file-downloader.service';

/**
 * Helpers for downloading a task's submission zip, shared by the components that show or
 * reuse a submission's files.
 */

/** Download a file as a Blob through the file downloader, which handles large files in parts. */
export function downloadArchiveBlob(
  fileDownloader: FileDownloaderService,
  url: string,
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    fileDownloader.downloadBlob(
      url,
      (resourceUrl: string) => {
        // Read the assembled blob url rather than the response body, as large
        // files arrive in parts and the body only holds the last part.
        fetch(resourceUrl)
          .then((response) => response.blob())
          .then(resolve, reject)
          .finally(() => URL.revokeObjectURL(resourceUrl));
      },
      (error) => reject(error),
    );
  });
}

/**
 * True when the file is a zip. The API sends a placeholder PDF when a task has no stored
 * submission zip, so this tells "no files" apart from a real submission.
 */
export async function isZipArchive(blob: Blob): Promise<boolean> {
  const signature = new Uint8Array(await blob.slice(0, 2).arrayBuffer());
  return signature.length === 2 && signature[0] === 0x50 && signature[1] === 0x4b;
}
