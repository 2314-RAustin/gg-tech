import { InvalidScoreException } from '@catalog/domain/movie/exceptions/invalid-score.exception';

import { NumberValueObject } from '@common/domain/value-object/primitives/number-value-object';

export const MIN_SCORE = 0.0;
export const MAX_SCORE = 10.0;
export const SCORE_DECIMAL_PLACES = 1;

// Business rules for movie scores
export class Score extends NumberValueObject {
  constructor(value: number) {
    super(value);
    this.ensureValidScore(value);
  }

  get value(): number {
    return this._value;
  }

  private ensureValidScore(value: number): void {
    this.ensureIsRequired(value);
    this.ensureIsNumeric(value);
    this.ensureValidRange(value);
    this.ensureValidPrecision(value);
  }

  private ensureIsRequired(value: number): void {
    if (value === null || value === undefined) {
      throw new InvalidScoreException('The movie score is required.');
    }
  }

  private ensureIsNumeric(value: number): void {
    if (typeof value !== 'number' || isNaN(value)) {
      throw new InvalidScoreException('The movie score must be a valid number.');
    }

    if (!isFinite(value)) {
      throw new InvalidScoreException('The movie score must be a finite number.');
    }
  }

  private ensureValidRange(value: number): void {
    if (value < MIN_SCORE) {
      throw new InvalidScoreException(`The movie score cannot be less than ${MIN_SCORE}.`);
    }

    if (value > MAX_SCORE) {
      throw new InvalidScoreException(`The movie score cannot be greater than ${MAX_SCORE}.`);
    }
  }

  private ensureValidPrecision(value: number): void {
    const decimalPlaces = (value.toString().split('.')[1] || '').length;

    if (decimalPlaces > SCORE_DECIMAL_PLACES) {
      throw new InvalidScoreException(
        `The movie score can have at most ${SCORE_DECIMAL_PLACES} decimal place.`,
      );
    }
  }
}
