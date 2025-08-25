import ResourceNotFoundDomainException from '@common/domain/exceptions/resource-not-found.exception';

export class PlatformNotFoundException extends ResourceNotFoundDomainException {
  private static readonly ERROR_NAME = 'PLATFORM_NOT_FOUND';

  constructor(platformId: string) {
    super(PlatformNotFoundException.ERROR_NAME, `Platform with ID ${platformId} not found`);
  }
}
