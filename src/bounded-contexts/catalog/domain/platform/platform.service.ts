import { PlatformHasActiveUsersException } from '@catalog/domain/platform/exceptions/platform-has-active-users.exception';
import { PlatformNotFoundException } from '@catalog/domain/platform/exceptions/platform-not-found.exception';
import { TitleAlreadyExistsException } from '@catalog/domain/platform/exceptions/title-already-exists.exception';
import { Platform } from '@catalog/domain/platform/platform.model';
import {
  ICreatePlatformSchema,
  IUpdatePlatformSchema,
} from '@catalog/domain/platform/schemas/platform-primitives.schema';
import { PlatformStatusEnum } from '@catalog/domain/platform/vos/platform-status.vo';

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
    platformId: string,
    platformFound: Platform | null,
  ): void {
    if (platformFound && platformFound.id === platformId) {
      return;
    }

    throw new TitleAlreadyExistsException(
      `Another platform with this title ${title} already exists`,
    );
  }

  public ensurePlatformExists(platform: Platform | null, platformId: string): Platform {
    if (!platform) {
      throw new PlatformNotFoundException(platformId);
    }

    return platform;
  }

  public ensureCanDeactivate(
    updateData: IUpdatePlatformSchema,
    currentStatus: PlatformStatusEnum | undefined,
    hasActiveUsers: boolean,
    platformId: string,
  ): void {
    if (
      updateData.status &&
      updateData.status === PlatformStatusEnum.INACTIVE &&
      currentStatus === PlatformStatusEnum.ACTIVE &&
      hasActiveUsers
    ) {
      throw new PlatformHasActiveUsersException(platformId);
    }
  }
}
