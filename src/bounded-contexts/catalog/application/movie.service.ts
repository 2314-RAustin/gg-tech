import { MOVIE_REPOSITORY } from '@catalog/domain/constants/injection-tokens';
import { IMovieContract } from '@catalog/domain/movie/movie.contract';
import { Movie } from '@catalog/domain/movie/movie.model';
import { ICreateMovieSchema } from '@catalog/domain/movie/schemas/movie.schema';
import { Inject, Injectable } from '@nestjs/common';

@Injectable()
export class MovieService {
  constructor(
    @Inject(MOVIE_REPOSITORY)
    private readonly movieRepository: IMovieContract,
  ) {}

  async createMovie(movie: ICreateMovieSchema): Promise<Movie> {
    const newMovie = Movie.create(movie);

    return this.movieRepository.persist(newMovie);
  }
}
