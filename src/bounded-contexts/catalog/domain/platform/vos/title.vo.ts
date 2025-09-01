import { TitleInvalidException } from '@catalog/domain/platform/exceptions/title-invalid.exception';

import { StringValueObject } from '@common/domain/value-object/primitives/string-value-object';

export const MAX_PLATFORM_TITLE_LENGTH = 100;
export const MIN_PLATFORM_TITLE_LENGTH = 2;

// Business rules for platform titles
const PLATFORM_TITLE_PATTERN = /^[a-zA-ZÀ-ÿ\u0100-\u017f0-9\s\-_.&+()!]+$/; // Letters, numbers, common symbols
const FORBIDDEN_PATTERNS = [
  /^(\s+|\s+$)/, // Leading or trailing whitespace
  /\s{3,}/, // Three or more consecutive spaces
  /^[^a-zA-ZÀ-ÿ\u0100-\u017f0-9]/, // Must start with alphanumeric character
];

export class Title extends StringValueObject {
  constructor(value: string) {
    super(value);
    this.ensureValidTitle(value);
  }

  get value(): string {
    return this._value;
  }

  private ensureValidTitle(value: string): void {
    this.ensureIsRequired(value);
    this.ensureValidLength(value);
    this.ensureValidFormat(value);
    this.ensureNoForbiddenPatterns(value);
  }

  private ensureIsRequired(value: string): void {
    if (!value || value.trim().length === 0) {
      throw new TitleInvalidException('The platform title is required and cannot be empty.');
    }
  }

  private ensureValidLength(value: string): void {
    const trimmedValue = value.trim();

    if (trimmedValue.length < MIN_PLATFORM_TITLE_LENGTH) {
      throw new TitleInvalidException(
        `The platform title must be at least ${MIN_PLATFORM_TITLE_LENGTH} characters long.`,
      );
    }

    if (trimmedValue.length > MAX_PLATFORM_TITLE_LENGTH) {
      throw new TitleInvalidException(
        `The platform title must be at most ${MAX_PLATFORM_TITLE_LENGTH} characters long.`,
      );
    }
  }

  private ensureValidFormat(value: string): void {
    if (!PLATFORM_TITLE_PATTERN.test(value)) {
      throw new TitleInvalidException(
        'The platform title can only contain letters, numbers, and common symbols.',
      );
    }
  }

  private ensureNoForbiddenPatterns(value: string): void {
    for (const pattern of FORBIDDEN_PATTERNS) {
      if (pattern.test(value)) {
        if (pattern === FORBIDDEN_PATTERNS[0]) {
          throw new TitleInvalidException(
            'The platform title cannot have leading or trailing spaces.',
          );
        }
        if (pattern === FORBIDDEN_PATTERNS[1]) {
          throw new TitleInvalidException(
            'The platform title cannot have more than two consecutive spaces.',
          );
        }
        if (pattern === FORBIDDEN_PATTERNS[2]) {
          throw new TitleInvalidException(
            'The platform title must start with an alphanumeric character.',
          );
        }
      }
    }
  }
}
