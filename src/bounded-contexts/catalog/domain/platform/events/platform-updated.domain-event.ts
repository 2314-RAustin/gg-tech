import { Status } from '@catalog/domain/platform/vos/platform-status.vo';
import { IEvent } from '@nestjs/cqrs';

export interface IPlatformUpdatedPayload {
  platformId: string;
  previousName?: string;
  newName?: string;
  previousDescription?: string;
  newDescription?: string;
  previousStatus?: Status;
  newStatus?: Status;
  updatedAt: Date;
}

export class PlatformUpdatedDomainEvent implements IEvent {
  public readonly payload: IPlatformUpdatedPayload;

  constructor(payload: IPlatformUpdatedPayload) {
    this.payload = payload;
  }
}
