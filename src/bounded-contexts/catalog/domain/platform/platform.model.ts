import {
  ICreatePlatformSchema,
  IPlatformModelSchema,
  IPlatformPrimitivesSchema,
} from '@catalog/domain/platform/schemas/platform-primitives.schema';
import { Title, IconURL, Country } from '@catalog/domain/platform/vos';
import { Description } from '@catalog/domain/platform/vos/description.vo';
import { AggregateRoot } from '@nestjs/cqrs';

export class Platform extends AggregateRoot {
  public readonly schema: IPlatformModelSchema;

  constructor(schema: IPlatformModelSchema) {
    super();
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

  get description(): Description | undefined {
    return this.schema.description;
  }

  get iconURL(): IconURL {
    return this.schema.iconURL;
  }

  get countryOfOrigin(): Country | undefined {
    return this.schema.countryOfOrigin;
  }

  get launchDate(): Date | undefined {
    return this.schema.launchDate;
  }

  get createdAt(): Date {
    return this.schema.createdAt;
  }

  get updatedAt(): Date {
    return this.schema.updatedAt;
  }

  get toPrimitives(): IPlatformPrimitivesSchema {
    return {
      id: this.id,
      title: this.title.value,
      iconURL: this.iconURL.value,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
    };
  }

  public static create(schema: ICreatePlatformSchema): Platform {
    return new Platform({
      id: schema.id,
      title: new Title(schema.title),
      iconURL: new IconURL(schema.iconURL),
      countryOfOrigin: schema.countryOfOrigin ? new Country(schema.countryOfOrigin) : undefined,
      launchDate: schema.launchDate,
      description: schema.description ? new Description(schema.description) : undefined,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
  }
}
