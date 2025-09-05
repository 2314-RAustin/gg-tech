import { IMovieFilters } from '@catalog/application/use-cases/queries/movie/paginate/paginate-movies.query';
import { ListMovie } from '@catalog/domain/movie/list-movie.model';
import { IMovieRepository } from '@catalog/domain/movie/movie.contract';
import { Movie } from '@catalog/domain/movie/movie.model';

type SortableValueType = string | number | Date | undefined;

export class InMemoryMovieRepository implements IMovieRepository {
  private readonly movies: Movie[] = [];

  async persist(movie: Movie): Promise<Movie> {
    this.movies.push(movie);
    return Promise.resolve(movie);
  }

  async update(movie: Movie): Promise<Movie> {
    const index = this.movies.findIndex((m) => m.id === movie.id);
    if (index !== -1) {
      this.movies[index] = movie;
    }
    return Promise.resolve(movie);
  }

  async findByTitle(title: string): Promise<Movie | null> {
    const movie = this.movies.find((m) => m.title.value.toLowerCase() === title.toLowerCase());
    return Promise.resolve(movie || null);
  }

  async findByTitleExcludingId(title: string, movieId: string): Promise<Movie | null> {
    const movie = this.movies.find(
      (m) => m.title.value.toLowerCase() === title.toLowerCase() && m.id !== movieId,
    );
    return Promise.resolve(movie || null);
  }

  async findById(id: string): Promise<Movie | null> {
    const movie = this.movies.find((m) => m.id === id);
    return Promise.resolve(movie || null);
  }

  async findByIdWithPlatforms(id: string): Promise<Movie | null> {
    // In this in-memory implementation, movies already have platforms
    // In a real database, this would include a JOIN or populate operation
    const movie = this.movies.find((m) => m.id === id);
    return Promise.resolve(movie || null);
  }

  async paginate(
    page: number = 1,
    limit: number = 10,
    orderBy?: string,
    orderType: 'ASC' | 'DESC' = 'ASC',
    filters?: IMovieFilters,
  ): Promise<ListMovie> {
    let filteredMovies = [...this.movies];

    // Apply filters
    if (filters) {
      filteredMovies = this.applyFilters(filteredMovies, filters);
    }

    // Apply sorting
    if (orderBy) {
      filteredMovies = this.applySorting(filteredMovies, orderBy, orderType);
    }

    // Apply pagination
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + limit;
    const paginatedMovies = filteredMovies.slice(startIndex, endIndex);
    const totalMovies = filteredMovies.length;

    return Promise.resolve(ListMovie.create(paginatedMovies, totalMovies));
  }

  private applyFilters(movies: Movie[], filters: IMovieFilters): Movie[] {
    return movies.filter((movie) => {
      if (filters.id && movie.id !== filters.id) {
        return false;
      }
      if (filters.title && !movie.title.value.toLowerCase().includes(filters.title.toLowerCase())) {
        return false;
      }
      if (filters.slug && !movie.slug.value.toLowerCase().includes(filters.slug.toLowerCase())) {
        return false;
      }
      if (
        filters.directorName &&
        !movie.directorName.value.toLowerCase().includes(filters.directorName.toLowerCase())
      ) {
        return false;
      }
      if (filters.score !== undefined && movie.score.value !== filters.score) {
        return false;
      }
      if (filters.createdAtFrom && movie.schema.createdAt < filters.createdAtFrom) {
        return false;
      }
      if (filters.createdAtTo && movie.schema.createdAt > filters.createdAtTo) {
        return false;
      }
      return true;
    });
  }

  private applySorting(movies: Movie[], orderBy: string, orderType: 'ASC' | 'DESC'): Movie[] {
    return movies.sort((a, b) => {
      const valueA = this.getValueForSorting(a, orderBy);
      const valueB = this.getValueForSorting(b, orderBy);

      return this.compareValues(valueA, valueB, orderType);
    });
  }

  private getValueForSorting(movie: Movie, orderBy: string): SortableValueType {
    switch (orderBy) {
      case 'id':
        return movie.id;
      case 'title':
        return movie.title.value;
      case 'slug':
        return movie.slug.value;
      case 'directorName':
        return movie.directorName.value;
      case 'score':
        return movie.score.value;
      case 'createdAt':
        return movie.schema.createdAt;
      case 'updatedAt':
        return movie.schema.updatedAt;
      default:
        return movie.id;
    }
  }

  private compareValues(
    valueA: SortableValueType,
    valueB: SortableValueType,
    orderType: 'ASC' | 'DESC',
  ): number {
    if (valueA === undefined && valueB === undefined) return 0;
    if (valueA === undefined) return orderType === 'DESC' ? 1 : -1;
    if (valueB === undefined) return orderType === 'DESC' ? -1 : 1;

    if (orderType === 'DESC') {
      if (valueA < valueB) return 1;
      if (valueA > valueB) return -1;
      return 0;
    }

    if (valueA > valueB) return 1;
    if (valueA < valueB) return -1;
    return 0;
  }
}
