/**
 * Tracks created blob: Object URLs so UI components can clean them up reliably
 * on item removal, queue reset, or React unmount.
 */
export class ObjectUrlRegistry {
  private readonly urls = new Set<string>();

  create(blob: Blob): string {
    const url = URL.createObjectURL(blob);
    this.urls.add(url);
    return url;
  }

  revoke(url: string | undefined | null): void {
    if (!url) return;
    if (this.urls.delete(url)) {
      URL.revokeObjectURL(url);
    }
  }

  revokeAll(): void {
    for (const url of this.urls) {
      URL.revokeObjectURL(url);
    }
    this.urls.clear();
  }

  get activeCount(): number {
    return this.urls.size;
  }
}
