import { PlatformUpdatedDomainEvent } from '@catalog/domain/platform/events/platform-updated.domain-event';
import { Logger } from '@nestjs/common';
import { EventsHandler, IEventHandler } from '@nestjs/cqrs';

@EventsHandler(PlatformUpdatedDomainEvent)
export class PlatformUpdatedEventHandler implements IEventHandler<PlatformUpdatedDomainEvent> {
  private readonly logger = new Logger(PlatformUpdatedEventHandler.name);

  handle(event: PlatformUpdatedDomainEvent): void {
    this.logger.log(`Platform ${event.payload.platformId} was updated`);

    // Here you can add side effects like:
    // - Send notifications to users
    // - Update cache
    // - Sync with external systems
    // - Create audit logs
    // - Update search indexes
    
    if (event.payload.previousName !== event.payload.newName) {
      this.logger.log(
        `Platform name changed from "${event.payload.previousName}" to "${event.payload.newName}"`,
      );
    }

    if (event.payload.previousStatus !== event.payload.newStatus) {
      this.logger.log(
        `Platform status changed from "${event.payload.previousStatus}" to "${event.payload.newStatus}"`,
      );
    }
  }
}
