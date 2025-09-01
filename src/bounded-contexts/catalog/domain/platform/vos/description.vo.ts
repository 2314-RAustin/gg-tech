import { DescriptionInvalidException } from '@catalog/domain/platform/exceptions/description-invalid.exception';

import { StringValueObject } from '@common/domain/value-object/primitives/string-value-object';

export const MAX_PLATFORM_DESCRIPTION_LENGTH = 1000;
export const MIN_PLATFORM_DESCRIPTION_LENGTH = 10;

// Business rules for platform descriptions
const DESCRIPTION_PATTERN = /^[a-zA-ZÀ-ÿ\u0100-\u017f0-9\s\-_.,;:!?()'"&+@#%*]+$/; // Letters, numbers, punctuation
const FORBIDDEN_PATTERNS = [
  /^(\s+|\s+$)/, // Leading or trailing whitespace
  /\s{4,}/, // Four or more consecutive spaces
  /^[.,;:!?]/, // Cannot start with punctuation
  /[.,;:!?]$/, // Should end with proper punctuation
];

export class Description extends StringValueObject {
  constructor(value: string) {
    super(value);
    this.ensureValidDescription(value);
  }

  get value(): string {
    return this._value;
  }

  private ensureValidDescription(value: string): void {
    this.ensureIsRequired(value);
    this.ensureValidLength(value);
    this.ensureValidFormat(value);
    this.ensureNoForbiddenPatterns(value);
    this.ensureProperContent(value);
  }

  private ensureIsRequired(value: string): void {
    if (!value || value.trim().length === 0) {
      throw new DescriptionInvalidException(
        'The platform description is required and cannot be empty.',
      );
    }
  }

  private ensureValidLength(value: string): void {
    const trimmedValue = value.trim();

    if (trimmedValue.length < MIN_PLATFORM_DESCRIPTION_LENGTH) {
      throw new DescriptionInvalidException(
        `The platform description must be at least ${MIN_PLATFORM_DESCRIPTION_LENGTH} characters long.`,
      );
    }

    if (trimmedValue.length > MAX_PLATFORM_DESCRIPTION_LENGTH) {
      throw new DescriptionInvalidException(
        `The platform description cannot exceed ${MAX_PLATFORM_DESCRIPTION_LENGTH} characters.`,
      );
    }
  }

  private ensureValidFormat(value: string): void {
    if (!DESCRIPTION_PATTERN.test(value)) {
      throw new DescriptionInvalidException(
        'The platform description contains invalid characters. Only letters, numbers, and common punctuation are allowed.',
      );
    }
  }

  private ensureNoForbiddenPatterns(value: string): void {
    if (FORBIDDEN_PATTERNS[0].test(value)) {
      throw new DescriptionInvalidException(
        'The platform description cannot have leading or trailing spaces.',
      );
    }

    if (FORBIDDEN_PATTERNS[1].test(value)) {
      throw new DescriptionInvalidException(
        'The platform description cannot have more than three consecutive spaces.',
      );
    }

    if (FORBIDDEN_PATTERNS[2].test(value)) {
      throw new DescriptionInvalidException(
        'The platform description cannot start with punctuation.',
      );
    }
  }

  private ensureProperContent(value: string): void {
    // Ensure the description has meaningful content (not just repeated characters)
    const meaningfulCharacters = value.replace(/[\s.,;:!?\-_()'"&+@#%*]/g, '');

    if (meaningfulCharacters.length < MIN_PLATFORM_DESCRIPTION_LENGTH / 2) {
      throw new DescriptionInvalidException(
        'The platform description must contain meaningful content, not just punctuation and spaces.',
      );
    }

    // Check for repeated characters (more than 4 consecutive identical characters)
    if (/(.)\1{4,}/.test(value)) {
      throw new DescriptionInvalidException(
        'The platform description cannot contain more than 4 consecutive identical characters.',
      );
    }
  }
}
