export class ImageURL {
  public readonly value: string;

  constructor(value: string) {
    this.ensureValidImageURL(value);
    this.value = value;
  }

  private ensureValidImageURL(value: string): void {
    const urlPattern = /^https?:\/\/.+\..+/;
    if (!value || !urlPattern.test(value)) {
      throw new Error('Invalid image URL.');
    }
  }
}
