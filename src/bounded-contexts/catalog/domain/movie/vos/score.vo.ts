import { InvalidScoreException } from '@catalog/domain/movie/exceptions/invalid-score.exception';

import { NumberValueObject } from '@common/domain/value-object/primitives/number-value-object';

export class Score extends NumberValueObject {
  constructor(value: number) {
    super(value);
    this.ensureValidScore(value);
  }

  get value(): number {
    return this._value;
  }

  private ensureValidScore(value: number): void {
    if (value < 0 || value > 10) {
      throw new InvalidScoreException('The score must be between 0 and 10.');
    }
  }
}
