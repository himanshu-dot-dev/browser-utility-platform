export function replaceFileExtension(filename: string, nextExt: string): string {
  const cleanExt = nextExt.replace(/^\./, '');
  const dotIdx = filename.lastIndexOf('.');
  const base = dotIdx > 0 ? filename.slice(0, dotIdx) : filename;
  return `${base}.${cleanExt}`;
}

export function triggerBlobDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.rel = 'noopener';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function extensionForImageFormat(format: 'jpeg' | 'png' | 'webp' | 'avif'): string {
  return format === 'jpeg' ? 'jpg' : format;
}

export function inferImageOutputFormat(mimeType: string): 'jpeg' | 'png' | 'webp' | 'avif' {
  if (mimeType === 'image/png') return 'png';
  if (mimeType === 'image/webp') return 'webp';
  if (mimeType === 'image/avif') return 'avif';
  return 'jpeg';
}
