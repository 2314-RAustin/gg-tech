import { CreateMovieCommand } from '@catalog/application/commands/create-movie.command';
import { Movie } from '@catalog/domain/movie/movie.model';
import { CreateMovieDto } from '@catalog/infrastructure/http/dtos/create-movie.dto';
import { Controller, Post, Body } from '@nestjs/common';
import { CommandBus, QueryBus } from '@nestjs/cqrs';

@Controller('movies')
export class MovieController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @Post()
  create(@Body() createMovieDto: CreateMovieDto): Promise<Movie> {
    return this.commandBus.execute<CreateMovieCommand, Movie>(
      new CreateMovieCommand(
        createMovieDto.title,
        createMovieDto.slug,
        createMovieDto.directorName,
        createMovieDto.imageUrl,
        createMovieDto.score,
      ),
    );
  }
}
