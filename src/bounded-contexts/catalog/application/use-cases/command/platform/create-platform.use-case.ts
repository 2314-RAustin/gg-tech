import { CreatePlatformCommand } from '@catalog/application/use-cases/command/platform/create-platform.command';
import { PLATFORM_REPOSITORY } from '@catalog/domain/constants/injection-tokens';
import { IPlatformRepository } from '@catalog/domain/platform/platform.contract';
import { PlatformService } from '@catalog/domain/platform/platform.service';
import { Inject } from '@nestjs/common';
import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';

import { ID_GENERATOR_SERVICE } from '@common/infrastructure/ids/contracts/id-factory.contract';
import { IdGeneratorService } from '@common/infrastructure/ids/id-generator.service';

@CommandHandler(CreatePlatformCommand)
export class CreatePlatformHandler implements ICommandHandler<CreatePlatformCommand> {
  constructor(
    @Inject(PLATFORM_REPOSITORY)
    private readonly platformRepository: IPlatformRepository,
    @Inject(ID_GENERATOR_SERVICE)
    private readonly idGeneratorService: IdGeneratorService,
    private readonly platformService: PlatformService,
  ) {}
  public async execute(command: CreatePlatformCommand): Promise<void> {
    await this.ensurePlatformDoesUnique(command);

    const id = this.idGeneratorService.uuidV6();

    await this.platformService.create({
      id,
      title: command.title,
      iconURL: command.url,
      countryOfOrigin: command.countryOfOrigin,
      launchDate: command.launchDate,
      description: command.description,
    });
  }

  private async ensurePlatformDoesUnique(command: CreatePlatformCommand): Promise<void> {
    const platformFound = await this.platformRepository.searchByTitle(command.title);
    if (platformFound) {
      throw new Error('Platform with this title already exists');
    }
  }
}
