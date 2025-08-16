import BusinessConflictDomainException from '@common/domain/exceptions/business-conflict.exception';

export class TitleAlreadyExistsException extends BusinessConflictDomainException {
  private static readonly ERROR_NAME = 'TITLE_ALREADY_EXISTS';

  constructor(message: string) {
    super(TitleAlreadyExistsException.ERROR_NAME, message);
  }
}
