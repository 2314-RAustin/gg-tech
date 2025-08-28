import { PaginateMoviesQuery } from '@catalog/application/use-cases/queries/movie/paginate/paginate-movies.query';
import { MOVIE_REPOSITORY } from '@catalog/domain/constants/injection-tokens';
import { ListMovie } from '@catalog/domain/movie/list-movie.model';
import { IMovieRepository } from '@catalog/domain/movie/movie.contract';
import { Inject } from '@nestjs/common';
import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';

@QueryHandler(PaginateMoviesQuery)
export class PaginateMoviesUseCase implements IQueryHandler<PaginateMoviesQuery> {
  constructor(
    @Inject(MOVIE_REPOSITORY)
    private readonly movieRepository: IMovieRepository,
  ) {}

  async execute(query: PaginateMoviesQuery): Promise<ListMovie> {
    const { page, limit, orderBy, orderType, filters } = query;

    return await this.movieRepository.paginate(page, limit, orderBy, orderType, filters);
  }
}
