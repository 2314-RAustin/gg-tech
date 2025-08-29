import {
  PlatformUpdatedDomainEvent,
  IPlatformUpdatedPayload,
} from '@catalog/domain/platform/events/platform-updated.domain-event';
import {
  ICreatePlatformSchema,
  IPlatformModelSchema,
  IPlatformPrimitivesSchema,
  IUpdatePlatformSchema,
} from '@catalog/domain/platform/schemas/platform-primitives.schema';
import { Country } from '@catalog/domain/platform/vos/country.vo';
import { Description } from '@catalog/domain/platform/vos/description.vo';
import { IconURL } from '@catalog/domain/platform/vos/icon-url.vo';
import { Status, PlatformStatusEnum } from '@catalog/domain/platform/vos/platform-status.vo';
import { Title } from '@catalog/domain/platform/vos/title.vo';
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

  get status(): Status {
    return this.schema.status;
  }

  public toPrimitives(): IPlatformPrimitivesSchema {
    return {
      id: this.id,
      title: this.title.value,
      iconURL: this.iconURL.value,
      status: this.status.toString(),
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
      status: new Status(PlatformStatusEnum.ACTIVE),
      createdAt: new Date(),
      updatedAt: new Date(),
    });
  }

  public update(updateData: IUpdatePlatformSchema): void {
    const previousData = {
      name: this.title.value,
      description: this.description?.value,
      status: this.status,
    };

    // Update the schema with new values
    if (updateData.name) {
      this.schema.title = new Title(updateData.name);
    }

    if (updateData.description) {
      this.schema.description = updateData.description
        ? new Description(updateData.description)
        : undefined;
    }

    if (updateData.status) {
      this.schema.status = new Status(updateData.status);
    }

    this.schema.updatedAt = new Date();

    // Create and apply domain event
    const eventPayload: IPlatformUpdatedPayload = {
      platformId: this.id,
      previousName: previousData.name,
      newName: this.title.value,
      previousDescription: previousData.description,
      newDescription: this.description?.value,
      previousStatus: previousData.status,
      newStatus: this.status,
      updatedAt: this.schema.updatedAt,
    };

    this.apply(new PlatformUpdatedDomainEvent(eventPayload));
  }
}
