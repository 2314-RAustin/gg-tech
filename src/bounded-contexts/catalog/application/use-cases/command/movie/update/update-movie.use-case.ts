import { UpdateMovieCommand } from '@catalog/application/use-cases/command/movie/update/update-movie.command';
import { MOVIE_REPOSITORY } from '@catalog/domain/constants/injection-tokens';
import { IMovieRepository } from '@catalog/domain/movie/movie.contract';
import { Movie } from '@catalog/domain/movie/movie.model';
import { MovieService } from '@catalog/domain/movie/movie.service';
import { Inject } from '@nestjs/common';
import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';

import ResourceNotFoundDomainException from '@common/domain/exceptions/resource-not-found.exception';

@CommandHandler(UpdateMovieCommand)
export class UpdateMovieUseCase implements ICommandHandler<UpdateMovieCommand> {
  constructor(
    @Inject(MOVIE_REPOSITORY)
    private readonly movieRepository: IMovieRepository,
    private readonly movieService: MovieService,
  ) {}

  async execute(command: UpdateMovieCommand): Promise<Movie> {
    // 1. Find the existing movie
    const existingMovie = await this.movieRepository.findById(command.id);
    if (!existingMovie) {
      throw new ResourceNotFoundDomainException(
        'MOVIE_NOT_FOUND',
        `Movie with ID ${command.id} not found`,
      );
    }

    // 2. If title is being updated, check uniqueness
    if (command.title) {
      const movieWithSameTitle = await this.movieRepository.findByTitleExcludingId(
        command.title,
        command.id,
      );
      this.movieService.ensureTitleIsUniqueForUpdate(movieWithSameTitle, command.id);
    }

    // 3. Update movie data (excluding platforms)
    const updateData = {
      title: command.title,
      slug: command.slug,
      directorName: command.directorName,
      imageURL: command.imageURL,
      score: command.score,
      genre: command.genre,
      releaseDate: command.releaseDate,
      duration: command.duration,
    };

    // Remove undefined values to avoid overwriting with undefined
    const filteredUpdateData = Object.fromEntries(
      Object.entries(updateData).filter(([, value]) => value !== undefined),
    );

    existingMovie.update(filteredUpdateData);

    // 4. Persist the updated movie
    return await this.movieRepository.update(existingMovie);
  }
}
