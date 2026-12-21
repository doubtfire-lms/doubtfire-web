const storageKey = 'submissionViewer';

export function prefersSubmissionPdf(): boolean {
  try {
    return localStorage.getItem(storageKey) !== 'files';
  } catch {
    return true;
  }
}

export function saveSubmissionViewerPreference(showPdf: boolean): void {
  try {
    localStorage.setItem(storageKey, showPdf ? 'pdf' : 'files');
  } catch {
    // The viewer can still switch when browser storage is unavailable.
  }
}
