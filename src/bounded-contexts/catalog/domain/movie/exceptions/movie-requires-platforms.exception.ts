import ValidationDomainException from '@common/domain/exceptions/validation.exception';

export class MovieRequiresPlatformsException extends ValidationDomainException {
  private static readonly ERROR_NAME = 'MOVIE_REQUIRES_PLATFORMS';

  constructor(message: string) {
    super(MovieRequiresPlatformsException.ERROR_NAME, message);
  }
}
