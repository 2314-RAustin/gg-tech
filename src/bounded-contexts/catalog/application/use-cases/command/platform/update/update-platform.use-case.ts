import { UpdatePlatformCommand } from '@catalog/application/use-cases/command/platform/update/update-platform.command';
import { MOVIE_REPOSITORY, PLATFORM_REPOSITORY } from '@catalog/domain/constants/injection-tokens';
import { IMovieRepository } from '@catalog/domain/movie/movie.contract';
import { IPlatformRepository } from '@catalog/domain/platform/platform.contract';
import { Platform } from '@catalog/domain/platform/platform.model';
import { PlatformService } from '@catalog/domain/platform/platform.service';
import { Inject } from '@nestjs/common';
import { CommandHandler, ICommandHandler, EventBus } from '@nestjs/cqrs';

@CommandHandler(UpdatePlatformCommand)
export class UpdatePlatformUseCase implements ICommandHandler<UpdatePlatformCommand> {
  constructor(
    @Inject(PLATFORM_REPOSITORY) private readonly platformRepository: IPlatformRepository,
    @Inject(MOVIE_REPOSITORY) private readonly movieRepository: IMovieRepository,
    private readonly platformService: PlatformService,
    private readonly eventBus: EventBus,
  ) {}

  public async execute(command: UpdatePlatformCommand): Promise<Platform> {
    const existingPlatform = await this.platformRepository.findById(command.id);
    const platform = this.platformService.ensurePlatformExists(existingPlatform, command.id);

    const isDifferentTitle = command.title && command.title !== platform.title.value;
    if (isDifferentTitle) {
      const platformWithSameName = await this.platformRepository.searchByTitle(command.title);
      this.platformService.ensureTitleIsUniqueForUpdate(
        command.title,
        command.id,
        platformWithSameName,
      );
    }

    // 3. Check if platform can be deactivated (if status is changing to inactive)
    if (command.status) {
      this.platformService.ensureCanDeactivate(
        {
          name: platform.title.value,
          description: platform.description?.value,
          status: command.status,
        },
        platform.status.value,
        true,
        command.id,
      );
    }

    // 4. Update the platform
    platform.update({
      name: command.title,
      description: command.description,
      status: command.status,
    });

    // 5. Persist the updated platform
    await this.platformRepository.update(existingPlatform!);

    // 6. Commit domain events
    existingPlatform!.commit();

    return existingPlatform!;
  }
}
