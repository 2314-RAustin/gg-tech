import { CreateMovieCommand } from '@catalog/application/use-cases/command/movie/create/create-movie.command';
import { Movie } from '@catalog/domain/movie/movie.model';
import { CreateMovieDto } from '@catalog/infrastructure/presentation/http/controllers/movie/create/dtos/create-movie-in.dto';
import { CreateMovieOutDto } from '@catalog/infrastructure/presentation/http/controllers/movie/create/dtos/create-movie-out.dto';
import { Body, Controller, Post } from '@nestjs/common';
import { CommandBus } from '@nestjs/cqrs';

@Controller('catalog/movies')
export class CreateMovieController {
  constructor(private readonly commandBus: CommandBus) {}

  @Post()
  async create(@Body() createMovieDto: CreateMovieDto): Promise<CreateMovieOutDto> {
    const movie = await this.commandBus.execute<CreateMovieCommand, Movie>(
      new CreateMovieCommand(
        createMovieDto.title,
        createMovieDto.slug,
        createMovieDto.directorName,
        createMovieDto.imageURL,
        createMovieDto.score,
        createMovieDto.genre,
        new Date(createMovieDto.releaseDate),
        createMovieDto.platformIds,
        createMovieDto.duration,
      ),
    );

    return new CreateMovieOutDto(movie);
  }
}
