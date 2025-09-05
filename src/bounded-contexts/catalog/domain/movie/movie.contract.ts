import { IMovieFilters } from '@catalog/application/use-cases/queries/movie/paginate/paginate-movies.query';
import { ListMovie } from '@catalog/domain/movie/list-movie.model';
import { Movie } from '@catalog/domain/movie/movie.model';

export interface IMovieRepository {
  persist(movie: Movie): Promise<Movie>;
  update(movie: Movie): Promise<Movie>;
  findByTitle(title: string): Promise<Movie | null>;
  findByTitleExcludingId(title: string, movieId: string): Promise<Movie | null>;
  findById(id: string): Promise<Movie | null>;
  findByIdWithPlatforms(id: string): Promise<Movie | null>;
  paginate(
    page?: number,
    limit?: number,
    orderBy?: string,
    orderType?: 'ASC' | 'DESC',
    filters?: IMovieFilters,
  ): Promise<ListMovie>;
}
