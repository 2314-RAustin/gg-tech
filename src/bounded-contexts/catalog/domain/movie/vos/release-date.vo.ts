import ValidationDomainException from '@common/domain/exceptions/validation.exception';
import { DateValueObject } from '@common/domain/value-object/primitives/date-value-object';

export class ReleaseDate extends DateValueObject {
  constructor(value: Date) {
    super(value);
    this.ensureIsValidReleaseDate(value);
  }

  get value(): Date {
    return this._value;
  }

  private ensureIsValidReleaseDate(value: Date): void {
    const now = new Date();
    const oneYearFromNow = new Date();
    oneYearFromNow.setFullYear(now.getFullYear() + 1);

    if (value > oneYearFromNow) {
      throw new ValidationDomainException(
        'InvalidReleaseDate',
        `Release date cannot be more than 1 year in the future. Current date: ${now.toISOString()}, provided date: ${value.toISOString()}`,
      );
    }

    // Optional: ensure it's not too far in the past (e.g., before cinema was invented)
    const earliestValidDate = new Date('1888-01-01'); // First known movie was made around 1888
    if (value < earliestValidDate) {
      throw new ValidationDomainException(
        'InvalidReleaseDate',
        `Release date cannot be before ${earliestValidDate.toISOString()}`,
      );
    }
  }
}
