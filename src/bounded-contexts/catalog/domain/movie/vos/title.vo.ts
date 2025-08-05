export class Title {
  public readonly value: string;

  constructor(value: string) {
    this.ensureValidTitle(value);
    this.value = value;
  }

  private ensureValidTitle(value: string): void {
    if (!value || value.length < 2 || value.length > 100) {
      throw new Error(
        'The title of the movie must be between 2 and 100 characters.',
      );
    }
  }
}
