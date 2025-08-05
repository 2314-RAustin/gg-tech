export class DirectorName {
  public readonly value: string;

  constructor(value: string) {
    this.ensureValidDirectorName(value);
    this.value = value;
  }

  private ensureValidDirectorName(value: string): void {
    if (!value || value.length < 2 || value.length > 100) {
      throw new Error(
        'The director name must be between 2 and 100 characters.',
      );
    }
  }
}
