export class IconURL {
  public readonly value: string;

  constructor(value: string) {
    if (!value || value.trim().length === 0) {
      throw new Error('IconURL cannot be empty');
    }

    try {
      new URL(value);
    } catch {
      throw new Error('Invalid URL format for IconURL');
    }

    this.value = value;
  }
}
