/**
 * Path helpers for files inside a submission archive.
 *
 * Kept apart from `archive-viewer.helpers.ts` (which loads the Monaco editor) so code that only
 * needs these, such as the submission upload dialog, doesn't pull the editor in with it.
 */

export function getArchiveBaseName(path: string): string {
  const lastSlash = path.lastIndexOf('/');
  return lastSlash >= 0 ? path.substring(lastSlash + 1) : path;
}

export function getOrderedUploadFileIndex(path: string): number | null {
  const fileName = getArchiveBaseName(path);
  const match = /^(\d+)-/.exec(fileName);
  if (!match) {
    return null;
  }

  const parsed = Number.parseInt(match[1], 10);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : null;
}

export function isArchivePathHidden(path: string): boolean {
  const segments = path.split('/').filter((segment) => segment.length > 0);
  return segments.some((segment) => segment.startsWith('.') || segment === '__MACOSX');
}
