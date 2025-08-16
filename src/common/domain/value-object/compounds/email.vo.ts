import DomainNotAllowedDomainException from '@common/domain/exceptions/domain-not-allowed.exception';
import { StringValueObject } from '@common/domain/value-object/primitives/string-value-object';

export default class Email extends StringValueObject {
  constructor(value: string) {
    super(value);
    this.assureIsValid();
  }

  public static create(value: string): Email {
    return new Email(value);
  }

  private assureIsValid(): void {
    if (typeof this._value !== 'string' || !Email.isValid(this._value)) {
      throw new DomainNotAllowedDomainException(
        'EMAIL_NOT_ALLOWED',
        `The email ${this._value} is not valid`,
      );
    }
  }

  public static isValid(value: string): boolean {
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    return emailRegex.test(value);
  }
}
