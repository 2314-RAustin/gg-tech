import { SUPPORTED_COUNTRIES } from '@catalog/domain/constants/general-rules';
import { CountryNotSupportedException } from '@catalog/domain/platform/exceptions/country-not-supported.exception';

import { StringValueObject } from '@common/domain/value-object/primitives/string-value-object';

export const MIN_COUNTRY_CODE_LENGTH = 2;
export const MAX_COUNTRY_CODE_LENGTH = 3;

// Business rules for country codes/names
const COUNTRY_CODE_PATTERN = /^[A-Z]{2,3}$/; // ISO country codes (2-3 uppercase letters)
const COUNTRY_NAME_PATTERN = /^[a-zA-ZÀ-ÿ\u0100-\u017f\s\-.'()]+$/; // Country names with accents

export class Country extends StringValueObject {
  constructor(value: string) {
    super(value);
    this.ensureValidCountry(value);
  }

  public get value(): string {
    return this._value;
  }

  private ensureValidCountry(value: string): void {
    this.ensureIsRequired(value);
    this.ensureValidFormat(value);
    this.ensureIsSupported(value);
  }

  private ensureIsRequired(value: string): void {
    if (!value || value.trim().length === 0) {
      throw new CountryNotSupportedException('The country is required and cannot be empty.');
    }
  }

  private ensureValidFormat(value: string): void {
    const trimmedValue = value.trim();

    // Check if it's a country code (2-3 uppercase letters)
    const isCountryCode = COUNTRY_CODE_PATTERN.test(trimmedValue);
    // Check if it's a country name
    const isCountryName = COUNTRY_NAME_PATTERN.test(trimmedValue);

    if (!isCountryCode && !isCountryName) {
      throw new CountryNotSupportedException(
        'The country must be either a valid ISO country code (2-3 uppercase letters) or a valid country name.',
      );
    }

    if (isCountryCode) {
      this.ensureValidCountryCodeLength(trimmedValue);
    } else {
      this.ensureValidCountryNameLength(trimmedValue);
    }
  }

  private ensureValidCountryCodeLength(value: string): void {
    if (value.length < MIN_COUNTRY_CODE_LENGTH || value.length > MAX_COUNTRY_CODE_LENGTH) {
      throw new CountryNotSupportedException(
        `The country code must be ${MIN_COUNTRY_CODE_LENGTH}-${MAX_COUNTRY_CODE_LENGTH} characters long.`,
      );
    }
  }

  private ensureValidCountryNameLength(value: string): void {
    if (value.length < 3) {
      throw new CountryNotSupportedException(
        'The country name must be at least 3 characters long.',
      );
    }

    if (value.length > 56) {
      // Longest country name is "The United Kingdom of Great Britain and Northern Ireland"
      throw new CountryNotSupportedException('The country name is too long.');
    }
  }

  private ensureIsSupported(value: string): void {
    const trimmedValue = value.trim();

    if (!SUPPORTED_COUNTRIES.includes(trimmedValue)) {
      throw new CountryNotSupportedException(
        `Country "${trimmedValue}" is not supported. Supported countries: ${SUPPORTED_COUNTRIES.join(', ')}`,
      );
    }
  }

  // Helper methods for business logic
  public isCountryCode(): boolean {
    return COUNTRY_CODE_PATTERN.test(this._value);
  }

  public isCountryName(): boolean {
    return COUNTRY_NAME_PATTERN.test(this._value) && !this.isCountryCode();
  }

  public static getSupportedCountries(): readonly string[] {
    return SUPPORTED_COUNTRIES;
  }
}
