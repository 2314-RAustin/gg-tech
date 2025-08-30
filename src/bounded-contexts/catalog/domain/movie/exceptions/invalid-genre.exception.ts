import ValidationDomainException from '@common/domain/exceptions/validation.exception';

export class InvalidGenreException extends ValidationDomainException {
  private static readonly ERROR_NAME = 'INVALID_GENRE';

  constructor(message: string) {
    super(InvalidGenreException.ERROR_NAME, message);
  }
}
