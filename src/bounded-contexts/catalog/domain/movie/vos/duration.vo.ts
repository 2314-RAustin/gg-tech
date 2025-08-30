import { InvalidDurationException } from '@catalog/domain/movie/exceptions/invalid-duration.exception';

import { NumberValueObject } from '@common/domain/value-object/primitives/number-value-object';

export class Duration extends NumberValueObject {
  constructor(value: number) {
    super(value);
    this.ensureIsValidDuration(value);
  }

  get value(): number {
    return this._value;
  }

  private ensureIsValidDuration(value: number): void {
    if (value <= 0) {
      throw new InvalidDurationException(`Duration must be greater than 0 minutes, got: ${value}`);
    }

    if (value > 600) {
      // Maximum reasonable duration: 10 hours
      throw new InvalidDurationException(`Duration must not exceed 600 minutes, got: ${value}`);
    }
  }
}
