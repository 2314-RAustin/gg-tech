import { PlatformHasActiveUsersException } from '@catalog/domain/platform/exceptions/platform-has-active-users.exception';
import { PlatformNotFoundException } from '@catalog/domain/platform/exceptions/platform-not-found.exception';
import { TitleAlreadyExistsException } from '@catalog/domain/platform/exceptions/title-already-exists.exception';
import { Platform } from '@catalog/domain/platform/platform.model';
import {
  ICreatePlatformSchema,
  IUpdatePlatformSchema,
} from '@catalog/domain/platform/schemas/platform-primitives.schema';
import { PlatformStatus, PlatformStatusEnum } from '@catalog/domain/platform/vos';

export class PlatformService {
  public create(schema: ICreatePlatformSchema): Platform {
    const { id, title, iconURL, countryOfOrigin, launchDate, description } = schema;

    const platform = Platform.create({
      id,
      title,
      iconURL,
      countryOfOrigin,
      launchDate,
      description,
    });

    return platform;
  }

  public ensureTitleIsUnique(title: string, platformFound: Platform | null): void {
    if (platformFound) {
      throw new TitleAlreadyExistsException('Platform with this title already exists');
    }
  }

  public ensureTitleIsUniqueForUpdate(
    title: string,
    currentPlatformId: string,
    platformFound: Platform | null,
  ): void {
    if (platformFound && platformFound.id !== currentPlatformId) {
      throw new TitleAlreadyExistsException('Platform with this title already exists');
    }
  }

  public ensurePlatformExists(platform: Platform | null, platformId: string): Platform {
    if (!platform) {
      throw new PlatformNotFoundException(platformId);
    }
    return platform;
  }

  public ensureCanDeactivate(
    updateData: IUpdatePlatformSchema,
    currentStatus: PlatformStatus | undefined,
    hasActiveUsers: boolean,
    platformId: string,
  ): void {
    if (
      updateData.status &&
      updateData.status === PlatformStatusEnum.INACTIVE.toString() &&
      currentStatus?.isActive() &&
      hasActiveUsers
    ) {
      throw new PlatformHasActiveUsersException(platformId);
    }
  }
}
