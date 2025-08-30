import ValidationDomainException from '@common/domain/exceptions/validation.exception';

export class InvalidReleaseDateException extends ValidationDomainException {
  private static readonly ERROR_NAME = 'INVALID_RELEASE_DATE';

  constructor(message: string) {
    super(InvalidReleaseDateException.ERROR_NAME, message);
  }
}
