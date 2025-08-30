import { InvalidTitleException } from '@catalog/domain/movie/exceptions/invalid-title.exception';

import { StringValueObject } from '@common/domain/value-object/primitives/string-value-object';

export class Title extends StringValueObject {
  constructor(value: string) {
    super(value);
    this.ensureValidTitle(value);
  }

  get value(): string {
    return this._value;
  }

  private ensureValidTitle(value: string): void {
    if (!value || value.length < 2 || value.length > 100) {
      throw new InvalidTitleException(
        'The title of the movie must be between 2 and 100 characters.',
      );
    }
  }
}
