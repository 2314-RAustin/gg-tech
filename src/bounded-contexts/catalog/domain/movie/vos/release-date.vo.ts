import { InvalidReleaseDateException } from '@catalog/domain/movie/exceptions/invalid-release-date.exception';

import { DateValueObject } from '@common/domain/value-object/primitives/date-value-object';

export const EARLIEST_CINEMA_YEAR = 1888; // First known movie was made around 1888
export const MAX_FUTURE_YEARS = 2; // Maximum years into the future allowed

// Business rules for movie release dates
export class ReleaseDate extends DateValueObject {
  constructor(value: Date) {
    super(value);
    this.ensureValidReleaseDate(value);
  }

  get value(): Date {
    return this._value;
  }

  private ensureValidReleaseDate(value: Date): void {
    this.ensureIsRequired(value);
    this.ensureIsValidDate(value);
    this.ensureNotTooFarInPast(value);
    this.ensureNotTooFarInFuture(value);
  }

  private ensureIsRequired(value: Date): void {
    if (!value) {
      throw new InvalidReleaseDateException('The movie release date is required.');
    }
  }

  private ensureIsValidDate(value: Date): void {
    if (!(value instanceof Date) || isNaN(value.getTime())) {
      throw new InvalidReleaseDateException('The movie release date must be a valid date.');
    }
  }

  private ensureNotTooFarInPast(value: Date): void {
    const earliestValidDate = new Date(`${EARLIEST_CINEMA_YEAR}-01-01`);

    if (value < earliestValidDate) {
      throw new InvalidReleaseDateException(
        `The movie release date cannot be before ${EARLIEST_CINEMA_YEAR} (the birth of cinema).`,
      );
    }
  }

  private ensureNotTooFarInFuture(value: Date): void {
    const now = new Date();
    const maxFutureDate = new Date();
    maxFutureDate.setFullYear(now.getFullYear() + MAX_FUTURE_YEARS);

    if (value > maxFutureDate) {
      throw new InvalidReleaseDateException(
        `The movie release date cannot be more than ${MAX_FUTURE_YEARS} years in the future.`,
      );
    }
  }

  // Helper methods for business logic
  public isInPast(): boolean {
    return this._value < new Date();
  }

  public isInFuture(): boolean {
    return this._value > new Date();
  }

  public isFromCurrentYear(): boolean {
    const currentYear = new Date().getFullYear();
    return this._value.getFullYear() === currentYear;
  }

  public getYear(): number {
    return this._value.getFullYear();
  }
}
