import { CreateMovieCommand } from '@catalog/application/use-cases/command/movie/create/create-movie.command';
import { MOVIE_REPOSITORY, PLATFORM_REPOSITORY } from '@catalog/domain/constants/injection-tokens';
import { IMovieRepository } from '@catalog/domain/movie/movie.contract';
import { Movie } from '@catalog/domain/movie/movie.model';
import { MovieService } from '@catalog/domain/movie/movie.service';
import { IPlatformRepository } from '@catalog/domain/platform/platform.contract';
import { Platform } from '@catalog/domain/platform/platform.model';
import { Inject } from '@nestjs/common';
import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';

import { ID_GENERATOR_SERVICE, IdGeneratorService } from '@common/infrastructure/ids';

@CommandHandler(CreateMovieCommand)
export class CreateMovieUseCase implements ICommandHandler<CreateMovieCommand> {
  constructor(
    @Inject(PLATFORM_REPOSITORY) private readonly platformRepository: IPlatformRepository,
    @Inject(MOVIE_REPOSITORY) private readonly movieRepository: IMovieRepository,
    @Inject(ID_GENERATOR_SERVICE) private readonly idGeneratorService: IdGeneratorService,
    private readonly movieService: MovieService,
  ) {}

  async execute(command: CreateMovieCommand): Promise<Movie> {
    const existingMovie = await this.movieRepository.findByTitle(command.title);
    this.movieService.ensureTitleIsUnique(existingMovie);

    let platforms: Platform[] = [];
    if (command.platformIds && command.platformIds.length > 0) {
      const uniquePlatformIds = [...new Set(command.platformIds)];
      const activePlatforms = await this.platformRepository.findActiveByIds(uniquePlatformIds);
      platforms = this.movieService.validatePlatforms(uniquePlatformIds, activePlatforms);
    }

    const movieId = this.idGeneratorService.uuidV6();

    const movie = Movie.create({
      id: movieId,
      title: command.title,
      slug: command.slug,
      directorName: command.directorName,
      imageURL: command.imageURL,
      score: command.score,
      genre: command.genre,
      releaseDate: command.releaseDate,
      duration: command.duration,
      platforms,
    });

    return await this.movieRepository.persist(movie);
  }
}
