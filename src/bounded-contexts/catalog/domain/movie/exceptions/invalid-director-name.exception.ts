import ValidationDomainException from '@common/domain/exceptions/validation.exception';

export class InvalidDirectorNameException extends ValidationDomainException {
  private static readonly ERROR_NAME = 'INVALID_DIRECTOR_NAME';

  constructor(message: string) {
    super(InvalidDirectorNameException.ERROR_NAME, message);
  }
}
