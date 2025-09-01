import { InvalidDirectorNameException } from '@catalog/domain/movie/exceptions/invalid-director-name.exception';

import { StringValueObject } from '@common/domain/value-object/primitives/string-value-object';

export const MAX_DIRECTOR_NAME_LENGTH = 100;
export const MIN_DIRECTOR_NAME_LENGTH = 2;

// Business rules for director names
const DIRECTOR_NAME_PATTERN = /^[a-zA-ZÀ-ÿ\u0100-\u017f\s\-.']+$/; // Letters, accents, spaces, hyphens, dots, apostrophes
const FORBIDDEN_PATTERNS = [
  /^(\s+|\s+$)/, // Leading or trailing whitespace
  /\s{2,}/, // Multiple consecutive spaces
  /\d/, // Numbers
  /[!@#$%^&*()_+=[\]{}|\\:";,<>?/]/, // Special characters except allowed ones
];

export class DirectorName extends StringValueObject {
  constructor(value: string) {
    super(value);
    this.ensureValidDirectorName(value);
  }

  get value(): string {
    return this._value;
  }

  private ensureValidDirectorName(value: string): void {
    this.ensureIsRequired(value);
    this.ensureValidLength(value);
    this.ensureValidFormat(value);
    this.ensureNoForbiddenPatterns(value);
  }

  private ensureIsRequired(value: string): void {
    if (!value || value.trim().length === 0) {
      throw new InvalidDirectorNameException('The director name is required and cannot be empty.');
    }
  }

  private ensureValidLength(value: string): void {
    const trimmedValue = value.trim();

    if (trimmedValue.length < MIN_DIRECTOR_NAME_LENGTH) {
      throw new InvalidDirectorNameException(
        `The director name must be at least ${MIN_DIRECTOR_NAME_LENGTH} characters long.`,
      );
    }

    if (trimmedValue.length > MAX_DIRECTOR_NAME_LENGTH) {
      throw new InvalidDirectorNameException(
        `The director name must be at most ${MAX_DIRECTOR_NAME_LENGTH} characters long.`,
      );
    }
  }

  private ensureValidFormat(value: string): void {
    if (!DIRECTOR_NAME_PATTERN.test(value)) {
      throw new InvalidDirectorNameException(
        'The director name can only contain letters, spaces, hyphens, dots, and apostrophes.',
      );
    }
  }

  private ensureNoForbiddenPatterns(value: string): void {
    for (const pattern of FORBIDDEN_PATTERNS) {
      if (pattern.test(value)) {
        if (pattern === FORBIDDEN_PATTERNS[0]) {
          throw new InvalidDirectorNameException(
            'The director name cannot have leading or trailing spaces.',
          );
        }
        if (pattern === FORBIDDEN_PATTERNS[1]) {
          throw new InvalidDirectorNameException(
            'The director name cannot have multiple consecutive spaces.',
          );
        }
        if (pattern === FORBIDDEN_PATTERNS[2]) {
          throw new InvalidDirectorNameException('The director name cannot contain numbers.');
        }
        if (pattern === FORBIDDEN_PATTERNS[3]) {
          throw new InvalidDirectorNameException(
            'The director name contains invalid special characters.',
          );
        }
      }
    }
  }
}
