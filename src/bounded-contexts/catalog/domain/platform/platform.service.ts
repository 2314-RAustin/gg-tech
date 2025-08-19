import { TitleAlreadyExistsException } from '@catalog/domain/platform/exceptions/title-already-exists.exception';
import { Platform } from '@catalog/domain/platform/platform.model';
import { ICreatePlatformSchema } from '@catalog/domain/platform/schemas/platform-primitives.schema';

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
}
