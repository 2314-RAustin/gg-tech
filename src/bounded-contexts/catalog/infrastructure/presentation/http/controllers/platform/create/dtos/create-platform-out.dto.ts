import { Platform } from '@catalog/domain/platform/platform.model';

export class CreatePlatformOutDto {
  public readonly id: string;
  public readonly title: string;
  public readonly iconURL: string;
  public readonly createdAt: Date;
  public readonly updatedAt: Date;

  constructor(platform: Platform) {
    const primitives = platform.toPrimitives();

    this.id = primitives.id;
    this.title = primitives.title;
    this.iconURL = primitives.iconURL;
    this.createdAt = primitives.createdAt;
    this.updatedAt = primitives.updatedAt;
  }
}
