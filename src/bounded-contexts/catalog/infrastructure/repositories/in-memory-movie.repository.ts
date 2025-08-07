import { Movie } from '@catalog/domain/movie/movie.model';
import { IMovieRepository } from '@catalog/domain/movie/movie.repository';

export class InMemoryMovieRepository implements IMovieRepository {
  private readonly movies: Movie[] = [];

  async create(movie: Movie): Promise<Movie> {
    this.movies.push(movie);
    return Promise.resolve(movie);
  }
}
