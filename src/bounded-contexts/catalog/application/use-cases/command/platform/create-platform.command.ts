import { ICommand } from '@nestjs/cqrs';

export class CreatePlatformCommand implements ICommand {
  public readonly id: string;
  public readonly title: string;
  public readonly url: string;
  public readonly countryOfOrigin?: string;
  public readonly launchDate?: Date | string;
  public readonly description?: string;

  constructor(props: CreatePlatformCommand) {
    Object.assign(this, props);
  }
}
