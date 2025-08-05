export class Slug {
  public readonly value: string;

  constructor(value: string) {
    this.ensureValidSlug(value);
    this.value = value;
  }

  private ensureValidSlug(value: string): void {
    if (!value || value.length < 2 || value.length > 100) {
      throw new Error(
        'The slug of the movie must be between 2 and 100 characters.',
      );
    }
  }
}
