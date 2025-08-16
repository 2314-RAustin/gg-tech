import { TitleAlreadyExistsException } from '@catalog/domain/platform/exceptions/title-already-exists.exception';
import { Platform } from '@catalog/domain/platform/platform.model';
import { ICreatePlatformSchema } from '@catalog/domain/platform/schemas/platform-primitives.schema';
import { Title, IconURL, Country, Description } from '@catalog/domain/platform/vos';
export class PlatformService {
  public create(schema: ICreatePlatformSchema): Platform {
    const { id, title, iconURL, countryOfOrigin, launchDate, description } = schema;

    const now = new Date();

    return new Platform({
      id,
      title: new Title(title),
      iconURL: new IconURL(iconURL),
      countryOfOrigin: countryOfOrigin ? new Country(countryOfOrigin) : undefined,
      launchDate: launchDate ?? undefined,
      description: description ? new Description(description) : undefined,
      createdAt: now,
      updatedAt: now,
    });
  }

  public ensureTitleIsUnique(title: string, platformFound: Platform | null): void {
    if (platformFound) {
      throw new TitleAlreadyExistsException('Platform with this title already exists');
    }
  }
}
