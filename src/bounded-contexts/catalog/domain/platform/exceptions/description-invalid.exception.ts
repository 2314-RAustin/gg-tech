import BusinessConflictDomainException from '@common/domain/exceptions/business-conflict.exception';

export class DescriptionInvalidException extends BusinessConflictDomainException {
  private static readonly ERROR_MESSAGE = 'Description is invalid';

  constructor(message: string) {
    super(DescriptionInvalidException.ERROR_MESSAGE, message);
  }
}
