export class PlatformDescription {
  public readonly value: string;

  constructor(value: string) {
    this.ensureValidDescription(value);
    this.value = value;
  }

  private ensureValidDescription(value: string): void {
    if (!value || value.trim().length === 0) {
      throw new Error('Platform description cannot be empty');
    }

    if (value.length < 10) {
      throw new Error('Platform description must be at least 10 characters long');
    }

    if (value.length > 500) {
      throw new Error('Platform description cannot exceed 500 characters');
    }

    // Validar que no contenga solo espacios en blanco
    if (value.trim().length < 10) {
      throw new Error('Platform description must contain at least 10 meaningful characters');
    }
  }
}
