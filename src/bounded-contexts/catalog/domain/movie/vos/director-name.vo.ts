import { InvalidDirectorNameException } from '@catalog/domain/movie/exceptions/invalid-director-name.exception';

import { StringValueObject } from '@common/domain/value-object/primitives/string-value-object';

export class DirectorName extends StringValueObject {
  constructor(value: string) {
    super(value);
    this.ensureValidDirectorName(value);
  }

  get value(): string {
    return this._value;
  }

  private ensureValidDirectorName(value: string): void {
    if (!value || value.length < 2 || value.length > 100) {
      throw new InvalidDirectorNameException(
        'The director name must be between 2 and 100 characters.',
      );
    }
  }
}
