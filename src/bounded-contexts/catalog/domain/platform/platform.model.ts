import {
  IPlatformModelSchema,
  IPlatformPrimitivesSchema,
} from '@catalog/domain/platform/schemas/platform-primitives.schema';
import { Title, IconURL } from '@catalog/domain/platform/vos';

export class Platform {
  public readonly schema: IPlatformModelSchema;

  constructor(schema: IPlatformModelSchema) {
    if (!schema || typeof schema !== 'object' || !('id' in schema)) {
      throw new Error('Invalid PlatformModelSchema');
    }

    this.schema = schema;
  }

  // Getters
  get id(): string {
    return this.schema.id;
  }

  get title(): Title {
    return this.schema.title;
  }

  get iconURL(): IconURL {
    return this.schema.iconURL;
  }

  get createdAt(): Date {
    return this.schema.createdAt;
  }

  get updatedAt(): Date {
    return this.schema.updatedAt;
  }

  // Methods
  static create(platform: IPlatformPrimitivesSchema): Platform {
    const platformSchema: IPlatformModelSchema = {
      id: platform.id,
      title: new Title(platform.title),
      iconURL: new IconURL(platform.iconURL),
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    return new Platform(platformSchema);
  }
}
