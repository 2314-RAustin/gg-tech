import { Movie } from '@catalog/domain/movie/movie.model';

export interface IMovieContract {
  persist(movie: Movie): Promise<Movie>;
}
