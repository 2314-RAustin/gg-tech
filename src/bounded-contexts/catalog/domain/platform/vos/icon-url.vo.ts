import { URLValueObject } from '@common/domain/value-object/compounds/url.vo';

export class IconURL extends URLValueObject {
  constructor(value: string) {
    super(value);
  }

  get value(): string {
    return this._value;
  }
}
