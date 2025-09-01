import { TitleInvalidException } from '@catalog/domain/platform/exceptions/title-invalid.exception';

import { StringValueObject } from '@common/domain/value-object/primitives/string-value-object';

export class Title extends StringValueObject {
  constructor(value: string) {
    super(value);
    this.ensureValidTitle(value);
  }

  private ensureValidTitle(value: string): void {
    if (!value || value.trim().length === 0) {
      throw new TitleInvalidException('Title cannot be empty');
    }
  }

  get value(): string {
    return this._value;
  }
}
