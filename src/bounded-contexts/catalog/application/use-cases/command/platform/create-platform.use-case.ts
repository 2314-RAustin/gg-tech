import { CreatePlatformCommand } from '@catalog/application/use-cases/command/platform/create-platform.command';
import { PLATFORM_REPOSITORY } from '@catalog/domain/constants/injection-tokens';
import { IPlatformRepository } from '@catalog/domain/platform/platform.contract';
import { PlatformService } from '@catalog/domain/platform/platform.service';
import { Inject } from '@nestjs/common';
import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';

@CommandHandler(CreatePlatformCommand)
export class CreatePlatformHandler implements ICommandHandler<CreatePlatformCommand> {
  constructor(
    private readonly platformService: PlatformService,
    @Inject(PLATFORM_REPOSITORY) private readonly platformRepository: IPlatformRepository,
  ) {}
  public async execute(command: CreatePlatformCommand): Promise<void> {
    await this.ensurePlatformDoesUnique(command);
  }

  private async ensurePlatformDoesUnique(command: CreatePlatformCommand): Promise<void> {
    const platformFound = await this.platformRepository.searchByTitle(command.title);
    if (platformFound) {
      throw new Error('Platform with this title already exists');
    }
  }
}
