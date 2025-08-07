import { Movie } from '@catalog/domain/movie/movie.model';

export interface IMovieRepository {
  create(movie: Movie): Promise<Movie>;
  // update(id: string, movie: Movie): Promise<Movie>;
  // delete(id: string): Promise<void>;
  // findById(id: string): Promise<Movie | null>;
  // findAll(): Promise<Movie[]>;
}
