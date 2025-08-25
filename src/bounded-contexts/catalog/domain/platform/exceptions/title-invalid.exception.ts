import BusinessConflictDomainException from '@common/domain/exceptions/business-conflict.exception';

export class TitleInvalidException extends BusinessConflictDomainException {
  private static readonly ERROR_NAME = 'TITLE_INVALID';

  constructor(message: string) {
    super(TitleInvalidException.ERROR_NAME, message);
  }
}
