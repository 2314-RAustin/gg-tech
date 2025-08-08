import { CreateMovieCommand } from '@catalog/application/commands/create-movie.command';
import { MovieService } from '@catalog/application/movie.service';
import { Movie } from '@catalog/domain/movie/movie.model';
import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';

@CommandHandler(CreateMovieCommand)
export class CreateMovieHandler implements ICommandHandler<CreateMovieCommand> {
  constructor(private readonly movieService: MovieService) {}

  async execute(command: CreateMovieCommand): Promise<Movie> {
    return this.movieService.createMovie(command);
  }
}
