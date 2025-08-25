import { SUPPORTED_COUNTRIES } from '@catalog/domain/constants/general-rules';
import { CountryNotSupportedException } from '@catalog/domain/platform/exceptions/country-not-supported.exception';

import { StringValueObject } from '@common/domain/value-object/primitives/string-value-object';

export class Country extends StringValueObject {
  constructor(value: string) {
    super(value);
    this.ensureValidCountry(value);
  }

  private ensureValidCountry(value: string): void {
    if (!value || value.trim().length === 0) {
      throw new Error('Country cannot be empty');
    }

    const trimmedValue = value.trim();
    if (!SUPPORTED_COUNTRIES.includes(trimmedValue)) {
      throw new CountryNotSupportedException(
        `Country "${trimmedValue}" is not supported. Supported countries: ${SUPPORTED_COUNTRIES.join(', ')}`,
      );
    }
  }

  public get value(): string {
    return this._value;
  }

  static getSupportedCountries(): readonly string[] {
    return SUPPORTED_COUNTRIES;
  }
}
