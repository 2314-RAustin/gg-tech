import { SUPPORTED_COUNTRIES } from '@catalog/domain/constants/general-rules';

export class Country {
  public readonly value: string;

  constructor(value: string) {
    this.ensureValidCountry(value);
    this.value = value;
  }

  private ensureValidCountry(value: string): void {
    if (!value || value.trim().length === 0) {
      throw new Error('Country cannot be empty');
    }

    const trimmedValue = value.trim();
    if (!SUPPORTED_COUNTRIES.includes(trimmedValue)) {
      throw new Error(
        `Country "${trimmedValue}" is not supported. Supported countries: ${SUPPORTED_COUNTRIES.join(', ')}`,
      );
    }
  }

  static getSupportedCountries(): readonly string[] {
    return SUPPORTED_COUNTRIES;
  }
}
