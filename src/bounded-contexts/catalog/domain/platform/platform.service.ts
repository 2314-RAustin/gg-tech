import { Platform } from '@catalog/domain/platform/platform.model';
import { ICreatePlatformSchema } from '@catalog/domain/platform/schemas/platform-primitives.schema';
import {
  Title,
  IconURL,
  Country,
  PlatformDescription,
  LaunchDate,
} from '@catalog/domain/platform/vos';

export class PlatformService {
  public create(createPlatformDto: ICreatePlatformSchema): Promise<Platform> {
    const platform = new Platform({
      id: createPlatformDto.id,
      title: new Title(createPlatformDto.title),
      iconURL: new IconURL(createPlatformDto.iconURL),
      countryOfOrigin: createPlatformDto.countryOfOrigin
        ? new Country(createPlatformDto.countryOfOrigin)
        : undefined,
      launchDate: createPlatformDto.launchDate
        ? new LaunchDate(createPlatformDto.launchDate)
        : undefined,
      description: createPlatformDto.description
        ? new PlatformDescription(createPlatformDto.description)
        : undefined,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    return Promise.resolve(platform);
  }
}
