export class Title {
  public readonly value: string;

  constructor(value: string) {
    if (!value || value.trim().length === 0) {
      throw new Error('Title cannot be empty');
    }

    this.value = value;
  }
}
