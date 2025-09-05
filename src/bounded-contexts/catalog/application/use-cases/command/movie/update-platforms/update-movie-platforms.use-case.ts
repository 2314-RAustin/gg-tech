import { UpdateMoviePlatformsCommand } from '@catalog/application/use-cases/command/movie/update-platforms/update-movie-platforms.command';
import { MOVIE_REPOSITORY, PLATFORM_REPOSITORY } from '@catalog/domain/constants/injection-tokens';
import { IMovieRepository } from '@catalog/domain/movie/movie.contract';
import { Movie } from '@catalog/domain/movie/movie.model';
import { MovieService } from '@catalog/domain/movie/movie.service';
import { IPlatformRepository } from '@catalog/domain/platform/platform.contract';
import { Inject } from '@nestjs/common';
import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';

import ResourceNotFoundDomainException from '@common/domain/exceptions/resource-not-found.exception';

@CommandHandler(UpdateMoviePlatformsCommand)
export class UpdateMoviePlatformsUseCase implements ICommandHandler<UpdateMoviePlatformsCommand> {
  constructor(
    @Inject(MOVIE_REPOSITORY)
    private readonly movieRepository: IMovieRepository,
    @Inject(PLATFORM_REPOSITORY)
    private readonly platformRepository: IPlatformRepository,
    private readonly movieService: MovieService,
  ) {}

  async execute(command: UpdateMoviePlatformsCommand): Promise<Movie> {
    // 1. Find the existing movie with current platform associations
    const existingMovie = await this.movieRepository.findByIdWithPlatforms(command.movieId);
    if (!existingMovie) {
      throw new ResourceNotFoundDomainException(
        'MOVIE_NOT_FOUND',
        `Movie with ID ${command.movieId} not found`,
      );
    }

    // 2. Get unique platform IDs to avoid duplicates
    const newPlatformIds = [...new Set(command.platformIds)];
    const currentPlatformIds = existingMovie.platformIds;

    // 3. If the platform associations haven't changed, return the movie as is
    if (
      newPlatformIds.length === currentPlatformIds.length &&
      newPlatformIds.every((id) => currentPlatformIds.includes(id))
    ) {
      return existingMovie;
    }

    // 4. Validate that all new platform IDs are active platforms
    const activePlatforms = await this.platformRepository.findActiveByIds(newPlatformIds);

    // 5. Use MovieService to validate and calculate platform changes
    const { finalPlatforms } = this.movieService.validatePlatformAssociations(
      currentPlatformIds,
      newPlatformIds,
      activePlatforms,
    );

    // 6. Update the movie's platform associations
    existingMovie.updatePlatforms(finalPlatforms);

    // 7. Persist the updated movie
    return await this.movieRepository.update(existingMovie);
  }
}
