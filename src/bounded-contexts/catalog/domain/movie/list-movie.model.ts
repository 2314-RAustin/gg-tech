import { Movie } from '@catalog/domain/movie/movie.model';
import { IMoviePrimitivesSchema } from '@catalog/domain/movie/schemas/movie.schema';

export interface IListMoviePrimitivesSchema {
  items: IMoviePrimitivesSchema[];
  total: number;
}

export class ListMovie {
  private readonly movies: Movie[];
  private readonly total: number;

  constructor(movies: Movie[], total: number) {
    this.movies = movies || [];
    this.total = total;
  }

  // Getters
  get items(): Movie[] {
    return this.movies;
  }

  get totalItems(): number {
    return this.total;
  }

  // Methods
  static create(movies: Movie[], total: number): ListMovie {
    return new ListMovie(movies, total);
  }

  static empty(): ListMovie {
    return new ListMovie([], 0);
  }

  public isEmpty(): boolean {
    return this.movies.length === 0;
  }

  public count(): number {
    return this.movies.length;
  }

  public toPrimitives(): IListMoviePrimitivesSchema {
    return {
      items: this.movies.map((movie) => movie.toPrimitives()),
      total: this.total,
    };
  }
}
