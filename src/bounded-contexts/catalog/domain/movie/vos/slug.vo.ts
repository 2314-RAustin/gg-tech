import { InvalidSlugException } from '@catalog/domain/movie/exceptions/invalid-slug.exception';

import { StringValueObject } from '@common/domain/value-object/primitives/string-value-object';

export class Slug extends StringValueObject {
  constructor(value: string) {
    super(value);
    this.ensureValidSlug(value);
  }

  get value(): string {
    return this._value;
  }

  private ensureValidSlug(value: string): void {
    if (!value || value.length < 2 || value.length > 100) {
      throw new InvalidSlugException('The slug of the movie must be between 2 and 100 characters.');
    }
  }
}
