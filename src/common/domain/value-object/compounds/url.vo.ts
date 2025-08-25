import InvalidOperationDomainException from '@common/domain/exceptions/invalid-operation.exception';
import { StringValueObject } from '@common/domain/value-object/primitives/string-value-object';

export class URLValueObject extends StringValueObject {
  constructor(value: string) {
    super(value);
    this.ensureValidUrl(value);
  }

  private ensureValidUrl(value: string): void {
    try {
      new URL(value);
    } catch {
      throw new InvalidOperationDomainException('URL_INVALID', `Invalid URL: ${value}`);
    }
  }
}
