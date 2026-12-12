const PREVIEW_EDGE = 2048;

export async function createPlanPanPreview(url: string): Promise<string | null> {
  try {
    const source = new Image();
    source.src = url;
    await source.decode();

    const longestSide = Math.max(source.naturalWidth, source.naturalHeight);
    if (!longestSide) {
      return null;
    }

    const scale = PREVIEW_EDGE / longestSide;
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(source.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(source.naturalHeight * scale));
    const context = canvas.getContext('2d');
    if (!context) {
      return null;
    }

    context.drawImage(source, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve));
    return blob ? URL.createObjectURL(blob) : null;
  } catch {
    return null;
  }
}
