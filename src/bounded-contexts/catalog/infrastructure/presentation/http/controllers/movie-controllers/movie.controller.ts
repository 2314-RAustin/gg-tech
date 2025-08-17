import { CreateMovieCommand } from '@catalog/application/use-cases/command/movie/create-movie.command';
import { Movie } from '@catalog/domain/movie/movie.model';
import { CreateMovieDto } from '@catalog/infrastructure/presentation/http/dtos/create-movie.dto';
import { Controller, Post, Body } from '@nestjs/common';
import { CommandBus } from '@nestjs/cqrs';

@Controller('movies')
export class MovieController {
  constructor(private readonly commandBus: CommandBus) {}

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
