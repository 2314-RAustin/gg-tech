import { UpdateMovieCommand } from '@catalog/application/use-cases/command/movie/update/update-movie.command';
import { UpdateMoviePlatformsCommand } from '@catalog/application/use-cases/command/movie/update-platforms/update-movie-platforms.command';
import { GetMovieQuery } from '@catalog/application/use-cases/queries/movie/get/get-movie.query';
import { Movie } from '@catalog/domain/movie/movie.model';
import { UpdateMovieInDto } from '@catalog/infrastructure/presentation/http/controllers/movie/update/dtos/update-movie-in.dto';
import { UpdateMovieOutDto } from '@catalog/infrastructure/presentation/http/controllers/movie/update/dtos/update-movie-out.dto';
import { Body, Controller, Param, Put, ParseUUIDPipe } from '@nestjs/common';
import { CommandBus, QueryBus } from '@nestjs/cqrs';

@Controller('catalog/movies')
export class UpdateMovieController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @Put(':id')
  async updateMovie(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateMovieInDto,
  ): Promise<UpdateMovieOutDto> {
    let updatedMovie: Movie | undefined;

    // If platformIds are provided, handle them separately
    if (dto.platformIds !== undefined) {
      // Update platforms using specialized use case
      const updatePlatformsCommand = new UpdateMoviePlatformsCommand({
        movieId: id,
        platformIds: dto.platformIds,
      });

      updatedMovie = await this.commandBus.execute<UpdateMoviePlatformsCommand, Movie>(
        updatePlatformsCommand,
      );
    }

    // Update other movie properties if any are provided
    const hasOtherUpdates = Object.keys(dto).some((key) => key !== 'platformIds');

    if (hasOtherUpdates) {
      const updateMovieCommand = new UpdateMovieCommand({
        id,
        title: dto.title,
        slug: dto.slug,
        directorName: dto.directorName,
        imageURL: dto.imageURL,
        score: dto.score,
        genre: dto.genre,
        releaseDate: dto.releaseDate ? new Date(dto.releaseDate) : undefined,
        duration: dto.duration,
      });

      updatedMovie = await this.commandBus.execute<UpdateMovieCommand, Movie>(updateMovieCommand);
    }

    // If no updates were provided, just return the current movie
    if (!updatedMovie) {
      const getMovieQuery = new GetMovieQuery({ id, includePlatforms: true });
      updatedMovie = await this.queryBus.execute<GetMovieQuery, Movie>(getMovieQuery);
    }

    return new UpdateMovieOutDto(updatedMovie);
  }
}
