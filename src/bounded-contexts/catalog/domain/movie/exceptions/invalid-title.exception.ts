import ValidationDomainException from '@common/domain/exceptions/validation.exception';

export class InvalidTitleException extends ValidationDomainException {
  private static readonly ERROR_NAME = 'INVALID_TITLE';

  constructor(message: string) {
    super(InvalidTitleException.ERROR_NAME, message);
  }
}
