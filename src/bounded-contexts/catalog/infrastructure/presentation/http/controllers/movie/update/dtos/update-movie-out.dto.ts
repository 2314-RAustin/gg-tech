import { Movie } from '@catalog/domain/movie/movie.model';
import { IPlatformPrimitivesSchema } from '@catalog/domain/platform/schemas/platform-primitives.schema';

export class UpdateMovieOutDto {
  public readonly id: string;
  public readonly title: string;
  public readonly slug: string;
  public readonly directorName: string;
  public readonly imageURL: string;
  public readonly score: number;
  public readonly genre: string;
  public readonly releaseDate: Date;
  public readonly duration?: number;
  public readonly createdAt: Date;
  public readonly updatedAt: Date;
  public readonly platforms: IPlatformPrimitivesSchema[];

  constructor(movie: Movie) {
    const primitives = movie.toPrimitives();
    this.id = primitives.id;
    this.title = primitives.title;
    this.slug = primitives.slug;
    this.directorName = primitives.directorName;
    this.imageURL = primitives.imageURL;
    this.score = primitives.score;
    this.genre = primitives.genre;
    this.releaseDate = primitives.releaseDate;
    this.duration = primitives.duration;
    this.createdAt = primitives.createdAt;
    this.updatedAt = primitives.updatedAt;
    this.platforms = primitives.platforms;
  }
}