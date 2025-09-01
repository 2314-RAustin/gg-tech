import { InvalidTitleException } from '@catalog/domain/movie/exceptions/invalid-title.exception';

import { StringValueObject } from '@common/domain/value-object/primitives/string-value-object';

export const MAX_TITLE_LENGTH = 200;
export const MIN_TITLE_LENGTH = 1;

// Business rules for movie titles
const TITLE_PATTERN = /^[a-zA-ZÀ-ÿ\u0100-\u017f0-9\s\-.:!?()'",]+$/; // Letters, numbers, common punctuation
const FORBIDDEN_PATTERNS = [
  /^(\s+|\s+$)/, // Leading or trailing whitespace
  /\s{3,}/, // Three or more consecutive spaces
  /^[^a-zA-ZÀ-ÿ\u0100-\u017f0-9]/, // Must start with alphanumeric character
  /[#$%^&*+=[\]{}|\\<>/]/, // Forbidden special characters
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
      throw new InvalidTitleException('The movie title is required and cannot be empty.');
    }
  }

  private ensureValidLength(value: string): void {
    const trimmedValue = value.trim();

    if (trimmedValue.length < MIN_TITLE_LENGTH) {
      throw new InvalidTitleException(
        `The movie title must be at least ${MIN_TITLE_LENGTH} character long.`,
      );
    }

    if (trimmedValue.length > MAX_TITLE_LENGTH) {
      throw new InvalidTitleException(
        `The movie title must be at most ${MAX_TITLE_LENGTH} characters long.`,
      );
    }
  }

  private ensureValidFormat(value: string): void {
    if (!TITLE_PATTERN.test(value)) {
      throw new InvalidTitleException(
        'The movie title can only contain letters, numbers, and common punctuation marks.',
      );
    }
  }

  private ensureNoForbiddenPatterns(value: string): void {
    for (const pattern of FORBIDDEN_PATTERNS) {
      if (pattern.test(value)) {
        if (pattern === FORBIDDEN_PATTERNS[0]) {
          throw new InvalidTitleException(
            'The movie title cannot have leading or trailing spaces.',
          );
        }
        if (pattern === FORBIDDEN_PATTERNS[1]) {
          throw new InvalidTitleException(
            'The movie title cannot have more than two consecutive spaces.',
          );
        }
        if (pattern === FORBIDDEN_PATTERNS[2]) {
          throw new InvalidTitleException(
            'The movie title must start with an alphanumeric character.',
          );
        }
        if (pattern === FORBIDDEN_PATTERNS[3]) {
          throw new InvalidTitleException('The movie title contains forbidden special characters.');
        }
      }
    }
  }
}
