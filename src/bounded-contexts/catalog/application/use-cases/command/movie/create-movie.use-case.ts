import { CreateMovieCommand } from '@catalog/application/use-cases/command/movie/create-movie.command';
// import { MovieService } from '@catalog/domain/movie/movie.service';
import { Movie } from '@catalog/domain/movie/movie.model';
import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';

@CommandHandler(CreateMovieCommand)
export class CreateMovieHandler implements ICommandHandler<CreateMovieCommand> {
  // constructor(private readonly movieService: MovieService) {}

  async execute(command: CreateMovieCommand): Promise<any> {
    // return this.movieService.create(command);
  }
}
