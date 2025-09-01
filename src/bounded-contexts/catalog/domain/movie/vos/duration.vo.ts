import { InvalidDurationException } from '@catalog/domain/movie/exceptions/invalid-duration.exception';

import { NumberValueObject } from '@common/domain/value-object/primitives/number-value-object';

export const MIN_DURATION_MINUTES = 1; // Minimum for short films
export const MAX_DURATION_MINUTES = 600; // Maximum reasonable duration: 10 hours
export const TYPICAL_SHORT_FILM_MAX = 30; // Minutes
export const TYPICAL_FEATURE_FILM_MIN = 60; // Minutes
export const TYPICAL_FEATURE_FILM_MAX = 240; // 4 hours

// Business rules for movie duration
export class Duration extends NumberValueObject {
  constructor(value: number) {
    super(value);
    this.ensureValidDuration(value);
  }

  get value(): number {
    return this._value;
  }

  private ensureValidDuration(value: number): void {
    this.ensureIsRequired(value);
    this.ensureIsPositiveInteger(value);
    this.ensureValidRange(value);
  }

  private ensureIsRequired(value: number): void {
    if (value === null || value === undefined) {
      throw new InvalidDurationException('The movie duration is required.');
    }
  }

  private ensureIsPositiveInteger(value: number): void {
    if (typeof value !== 'number' || isNaN(value)) {
      throw new InvalidDurationException('The movie duration must be a valid number.');
    }

    if (!isFinite(value)) {
      throw new InvalidDurationException('The movie duration must be a finite number.');
    }

    if (!Number.isInteger(value)) {
      throw new InvalidDurationException('The movie duration must be a whole number of minutes.');
    }

    if (value <= 0) {
      throw new InvalidDurationException('The movie duration must be a positive number.');
    }
  }

  private ensureValidRange(value: number): void {
    if (value < MIN_DURATION_MINUTES) {
      throw new InvalidDurationException(
        `The movie duration must be at least ${MIN_DURATION_MINUTES} minute.`,
      );
    }

    if (value > MAX_DURATION_MINUTES) {
      throw new InvalidDurationException(
        `The movie duration cannot exceed ${MAX_DURATION_MINUTES} minutes (10 hours).`,
      );
    }
  }

  // Helper methods for business logic
  public isShortFilm(): boolean {
    return this._value <= TYPICAL_SHORT_FILM_MAX;
  }

  public isFeatureFilm(): boolean {
    return this._value >= TYPICAL_FEATURE_FILM_MIN;
  }

  public isTypicalFeatureLength(): boolean {
    return this._value >= TYPICAL_FEATURE_FILM_MIN && this._value <= TYPICAL_FEATURE_FILM_MAX;
  }
}
