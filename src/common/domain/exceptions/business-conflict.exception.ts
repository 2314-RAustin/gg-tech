import DomainException from '@common/domain/exceptions/domain.exception';

export default class BusinessConflictDomainException extends DomainException {
  constructor(name: string, message: string, stack?: string) {
    super(name, message, stack);
  }
}
