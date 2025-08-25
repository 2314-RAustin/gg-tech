import BusinessConflictDomainException from '@common/domain/exceptions/business-conflict.exception';

export class PlatformHasActiveUsersException extends BusinessConflictDomainException {
  private static readonly ERROR_NAME = 'PLATFORM_HAS_ACTIVE_USERS';

  constructor(platformId: string) {
    super(
      PlatformHasActiveUsersException.ERROR_NAME,
      `Cannot deactivate platform ${platformId} because it has active users`,
    );
  }
}
