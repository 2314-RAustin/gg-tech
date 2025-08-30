import ValidationDomainException from '@common/domain/exceptions/validation.exception';

export class InvalidDurationException extends ValidationDomainException {
  private static readonly ERROR_NAME = 'INVALID_DURATION';

  constructor(message: string) {
    super(InvalidDurationException.ERROR_NAME, message);
  }
}
