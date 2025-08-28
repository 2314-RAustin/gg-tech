import { PaginateMoviesQuery } from '@catalog/application/use-cases/queries/movie/paginate/paginate-movies.query';
import { ListMovie } from '@catalog/domain/movie/list-movie.model';
import { PaginateMovieInDto } from '@catalog/infrastructure/presentation/http/controllers/movie/paginate/dtos/paginate-movie-in.dto';
import { PaginateMovieOutDto } from '@catalog/infrastructure/presentation/http/controllers/movie/paginate/dtos/paginate-movie-out.dto';
import { Controller, Get, Query } from '@nestjs/common';
import { QueryBus } from '@nestjs/cqrs';

@Controller('movies')
export class PaginateMovieController {
  constructor(private readonly queryBus: QueryBus) {}

  @Get()
  async paginateMovies(@Query() queryParams: PaginateMovieInDto): Promise<PaginateMovieOutDto> {
    const query = new PaginateMoviesQuery(queryParams);

    const result = await this.queryBus.execute<PaginateMoviesQuery, ListMovie>(query);

    return new PaginateMovieOutDto(result, query.page, query.limit);
  }
}
