import { GetMovieQuery } from '@catalog/application/use-cases/queries/movie/get/get-movie.query';
import { Movie } from '@catalog/domain/movie/movie.model';
import { GetMovieInDto } from '@catalog/infrastructure/presentation/http/controllers/movie/get/dtos/get-movie-in.dto';
import { GetMovieOutDto } from '@catalog/infrastructure/presentation/http/controllers/movie/get/dtos/get-movie-out.dto';
import { Controller, Get, Param, Query } from '@nestjs/common';
import { QueryBus } from '@nestjs/cqrs';

@Controller('catalog/movies')
export class GetMovieController {
  constructor(private readonly queryBus: QueryBus) {}

  @Get(':id')
  async getMovie(
    @Param('id') movieId: string,
    @Query() getMovieInDto: GetMovieInDto,
  ): Promise<GetMovieOutDto> {
    const movie = await this.queryBus.execute<GetMovieQuery, Movie>(
      new GetMovieQuery({
        id: movieId,
        includePlatforms: getMovieInDto.includePlatforms,
      }),
    );

    return new GetMovieOutDto(movie, getMovieInDto.includePlatforms);
  }
}
