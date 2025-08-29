import { PlatformStatusEnum } from '@catalog/domain/platform/vos/platform-status.vo';
import { ICommand } from '@nestjs/cqrs';

export class UpdatePlatformCommand implements ICommand {
  public readonly id: string;
  public readonly title?: string;
  public readonly description?: string;
  public readonly status?: PlatformStatusEnum;

  constructor(props: UpdatePlatformCommand) {
    Object.assign(this, props);
  }
}
