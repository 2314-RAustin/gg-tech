export class Score {
  public readonly value: number;

  constructor(value: number) {
    this.ensureValidScore(value);
    this.value = value;
  }

  private ensureValidScore(value: number): void {
    if (value < 0 || value > 10) {
      throw new Error('The score must be between 0 and 10.');
    }
  }
}
