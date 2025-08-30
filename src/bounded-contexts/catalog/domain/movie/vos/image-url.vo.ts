import { InvalidImageUrlException } from '@catalog/domain/movie/exceptions/invalid-image-url.exception';

import { StringValueObject } from '@common/domain/value-object/primitives/string-value-object';

export class ImageURL extends StringValueObject {
  constructor(value: string) {
    super(value);
    this.ensureValidImageURL(value);
  }

  get value(): string {
    return this._value;
  }

  private ensureValidImageURL(value: string): void {
    const urlPattern = /^https?:\/\/.+\..+/;
    if (!value || !urlPattern.test(value)) {
      throw new InvalidImageUrlException('Invalid image URL.');
    }
  }
}
