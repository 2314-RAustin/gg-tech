import BusinessConflictDomainException from '@common/domain/exceptions/business-conflict.exception';

export class CountryNotSupportedException extends BusinessConflictDomainException {
  private static readonly ERROR_MESSAGE = 'Country not supported';

  constructor(message: string) {
    super(CountryNotSupportedException.ERROR_MESSAGE, message);
  }
}
