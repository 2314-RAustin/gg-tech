import ValidationDomainException from '@common/domain/exceptions/validation.exception';

export class InvalidSlugException extends ValidationDomainException {
  private static readonly ERROR_NAME = 'INVALID_SLUG';

  constructor(message: string) {
    super(InvalidSlugException.ERROR_NAME, message);
  }
}
