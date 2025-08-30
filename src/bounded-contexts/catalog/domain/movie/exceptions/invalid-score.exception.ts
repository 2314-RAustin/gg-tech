import ValidationDomainException from '@common/domain/exceptions/validation.exception';

export class InvalidScoreException extends ValidationDomainException {
  private static readonly ERROR_NAME = 'INVALID_SCORE';

  constructor(message: string) {
    super(InvalidScoreException.ERROR_NAME, message);
  }
}
