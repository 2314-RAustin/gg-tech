import ValidationDomainException from '@common/domain/exceptions/validation.exception';

export class InvalidImageUrlException extends ValidationDomainException {
  private static readonly ERROR_NAME = 'INVALID_IMAGE_URL';

  constructor(message: string) {
    super(InvalidImageUrlException.ERROR_NAME, message);
  }
}
