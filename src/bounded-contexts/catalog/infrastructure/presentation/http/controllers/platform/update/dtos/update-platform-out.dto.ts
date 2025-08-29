import { Platform } from '@catalog/domain/platform/platform.model';

export class UpdatePlatformOutDto {
  public readonly id: string;
  public readonly title: string;
  public readonly iconURL: string;
  public readonly countryOfOrigin?: string;
  public readonly launchDate?: Date | string;
  public readonly description?: string;
  public readonly status?: string;
  public readonly createdAt: Date;
  public readonly updatedAt: Date;

  constructor(platform: Platform) {
    const primitives = platform.toPrimitives();

    this.id = primitives.id;
    this.title = primitives.title;
    this.iconURL = primitives.iconURL;
    this.countryOfOrigin = primitives.countryOfOrigin;
    this.launchDate = primitives.launchDate;
    this.description = primitives.description;
    this.status = primitives.status;
    this.createdAt = primitives.createdAt;
    this.updatedAt = primitives.updatedAt;
  }
}
