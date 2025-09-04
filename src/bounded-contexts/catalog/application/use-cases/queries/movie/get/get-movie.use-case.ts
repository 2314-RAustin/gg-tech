import { GetMovieQuery } from '@catalog/application/use-cases/queries/movie/get/get-movie.query';
import { MOVIE_REPOSITORY, PLATFORM_REPOSITORY } from '@catalog/domain/constants/injection-tokens';
import { IMovieRepository } from '@catalog/domain/movie/movie.contract';
import { Movie } from '@catalog/domain/movie/movie.model';
import { IPlatformRepository } from '@catalog/domain/platform/platform.contract';
import { Inject } from '@nestjs/common';
import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';

import ResourceNotFoundDomainException from '@common/domain/exceptions/resource-not-found.exception';

@QueryHandler(GetMovieQuery)
export class GetMovieUseCase implements IQueryHandler<GetMovieQuery> {
  constructor(
    @Inject(MOVIE_REPOSITORY)
    private readonly movieRepository: IMovieRepository,
    @Inject(PLATFORM_REPOSITORY)
    private readonly platformRepository: IPlatformRepository,
  ) {}

  async execute(query: GetMovieQuery): Promise<Movie> {
    const { id, includePlatforms } = query;

    // Get movie with or without platforms based on the flag
    const movie = includePlatforms
      ? await this.movieRepository.findByIdWithPlatforms(id)
      : await this.movieRepository.findById(id);

    if (!movie) {
      throw new ResourceNotFoundDomainException('MOVIE_NOT_FOUND', `Movie with ID ${id} not found`);
    }

    // If platforms should be included but the movie doesn't have them populated,
    // populate them manually
    if (includePlatforms && movie.platforms.length === 0) {
      const platformIds = movie.platformIds;

      if (platformIds.length > 0) {
        const platforms = await this.platformRepository.findByIds(platformIds);
        movie.usePlatforms(platforms);
      }
    }

    return movie;
  }
}
