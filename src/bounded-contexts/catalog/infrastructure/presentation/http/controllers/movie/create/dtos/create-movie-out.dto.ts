import { Movie } from '@catalog/domain/movie/movie.model';
import { IPlatformPrimitivesSchema } from '@catalog/domain/platform/schemas/platform-primitives.schema';

export class CreateMovieOutDto {
  id: string;
  title: string;
  slug: string;
  directorName: string;
  imageURL: string;
  score: number;
  genre: string;
  duration?: number;
  releaseDate: Date;
  createdAt: Date;
  updatedAt: Date;
  platforms: IPlatformPrimitivesSchema[];

  constructor(movie: Movie) {
    const primitives = movie.toPrimitives();

    this.id = primitives.id;
    this.title = primitives.title;
    this.slug = primitives.slug;
    this.directorName = primitives.directorName;
    this.imageURL = primitives.imageURL;
    this.score = primitives.score;
    this.genre = primitives.genre;
    this.duration = primitives.duration;
    this.releaseDate = primitives.releaseDate;
    this.createdAt = primitives.createdAt;
    this.updatedAt = primitives.updatedAt;
    this.platforms = primitives.platforms;
  }
}
