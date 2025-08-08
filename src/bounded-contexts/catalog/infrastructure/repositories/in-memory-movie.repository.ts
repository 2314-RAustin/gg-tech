import { IMovieContract } from '@catalog/domain/movie/movie.contract';
import { Movie } from '@catalog/domain/movie/movie.model';

export class InMemoryMovieRepository implements IMovieContract {
  private readonly movies: Movie[] = [];

  async persist(movie: Movie): Promise<Movie> {
    this.movies.push(movie);
    return Promise.resolve(movie);
  }
}
