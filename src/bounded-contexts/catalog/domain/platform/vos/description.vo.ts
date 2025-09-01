import { DescriptionInvalidException } from '@catalog/domain/platform/exceptions/description-invalid.exception';

import { StringValueObject } from '@common/domain/value-object/primitives/string-value-object';

export class Description extends StringValueObject {
  constructor(value: string) {
    super(value);
    this.ensureValidDescription(value);
  }

  private ensureValidDescription(value: string): void {
    if (!value || value.trim().length === 0) {
      throw new DescriptionInvalidException('Platform description cannot be empty');
    }

    if (value.length < 10) {
      throw new DescriptionInvalidException(
        'Platform description must be at least 10 characters long',
      );
    }

    if (value.length > 500) {
      throw new DescriptionInvalidException('Platform description cannot exceed 500 characters');
    }

    if (value.trim().length < 10) {
      throw new DescriptionInvalidException(
        'Platform description must contain at least 10 meaningful characters',
      );
    }
  }

  get value(): string {
    return this._value;
  }
}
