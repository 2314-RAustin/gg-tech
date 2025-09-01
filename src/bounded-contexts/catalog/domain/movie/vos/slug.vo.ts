import { InvalidSlugException } from '@catalog/domain/movie/exceptions/invalid-slug.exception';

import { StringValueObject } from '@common/domain/value-object/primitives/string-value-object';

export const MAX_SLUG_LENGTH = 100;
export const MIN_SLUG_LENGTH = 3;

// Business rules for slugs
const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/; // Lowercase letters, numbers, hyphens (kebab-case)

export class Slug extends StringValueObject {
  constructor(value: string) {
    super(value);
    this.ensureValidSlug(value);
  }

  get value(): string {
    return this._value;
  }

  private ensureValidSlug(value: string): void {
    this.ensureIsRequired(value);
    this.ensureValidLength(value);
    this.ensureValidFormat(value);
    this.ensureNoForbiddenPatterns(value);
  }

  private ensureIsRequired(value: string): void {
    if (!value || value.trim().length === 0) {
      throw new InvalidSlugException('The movie slug is required and cannot be empty.');
    }
  }

  private ensureValidLength(value: string): void {
    if (value.length < MIN_SLUG_LENGTH) {
      throw new InvalidSlugException(
        `The movie slug must be at least ${MIN_SLUG_LENGTH} characters long.`,
      );
    }

    if (value.length > MAX_SLUG_LENGTH) {
      throw new InvalidSlugException(
        `The movie slug must be at most ${MAX_SLUG_LENGTH} characters long.`,
      );
    }
  }

  private ensureValidFormat(value: string): void {
    if (!SLUG_PATTERN.test(value)) {
      throw new InvalidSlugException(
        'The movie slug must be in kebab-case format (lowercase letters, numbers, and hyphens only).',
      );
    }
  }

  private ensureNoForbiddenPatterns(value: string): void {
    this.ensureDoesNotStartWithHyphen(value);
    this.ensureDoesNotEndWithHyphen(value);
    this.ensureNoConsecutiveHyphens(value);
    this.ensureIsLowercase(value);
    this.ensureOnlyValidCharacters(value);
  }

  private ensureDoesNotStartWithHyphen(value: string): void {
    if (value.startsWith('-')) {
      throw new InvalidSlugException('The movie slug cannot start with a hyphen.');
    }
  }

  private ensureDoesNotEndWithHyphen(value: string): void {
    if (value.endsWith('-')) {
      throw new InvalidSlugException('The movie slug cannot end with a hyphen.');
    }
  }

  private ensureNoConsecutiveHyphens(value: string): void {
    if (/--+/.test(value)) {
      throw new InvalidSlugException('The movie slug cannot have consecutive hyphens.');
    }
  }

  private ensureIsLowercase(value: string): void {
    if (/[A-Z]/.test(value)) {
      throw new InvalidSlugException('The movie slug must be in lowercase.');
    }
  }

  private ensureOnlyValidCharacters(value: string): void {
    if (/[^a-z0-9-]/.test(value)) {
      throw new InvalidSlugException(
        'The movie slug can only contain lowercase letters, numbers, and hyphens.',
      );
    }
  }

  // Static method to generate slug from title
  public static fromTitle(title: string): Slug {
    const slugValue = title
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9\s-]/g, '') // Remove special characters
      .replace(/\s+/g, '-') // Replace spaces with hyphens
      .replace(/-+/g, '-'); // Remove consecutive hyphens

    return new Slug(slugValue);
  }
}
