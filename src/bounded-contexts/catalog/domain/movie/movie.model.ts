import {
  IMovieModelSchema,
  ICreateMovieSchema,
  IMoviePrimitivesSchema,
} from '@catalog/domain/movie/schemas/movie.schema';
import {
  Title,
  Slug,
  ImageURL,
  DirectorName,
  Score,
  Genre,
  Duration,
  ReleaseDate,
} from '@catalog/domain/movie/vos';
import { Platform } from '@catalog/domain/platform/platform.model';

export class Movie {
  public readonly schema: IMovieModelSchema;

  constructor(schema: IMovieModelSchema) {
    if (!schema || typeof schema !== 'object') {
      throw new Error('Invalid MovieModelSchema');
    }

    this.schema = schema;
  }

  // Getters
  get id(): string {
    return this.schema.id;
  }

  get title(): Title {
    return this.schema.title;
  }

  get slug(): Slug {
    return this.schema.slug;
  }

  get imageURL(): ImageURL {
    return this.schema.imageURL;
  }

  get directorName(): DirectorName {
    return this.schema.directorName;
  }

  get score(): Score {
    return this.schema.score;
  }

  get genre(): Genre {
    return this.schema.genre;
  }

  get duration(): Duration | undefined {
    return this.schema.duration;
  }

  get releaseDate(): ReleaseDate {
    return this.schema.releaseDate;
  }

  get platforms(): Platform[] {
    return this.schema.platforms;
  }

  get createdAt(): Date {
    return this.schema.createdAt;
  }

  get updatedAt(): Date {
    return this.schema.updatedAt;
  }

  // Methods
  static create(movieData: ICreateMovieSchema & { id: string; platforms: Platform[] }): Movie {
    return new Movie({
      id: movieData.id,
      title: new Title(movieData.title),
      slug: new Slug(movieData.slug),
      imageURL: new ImageURL(movieData.imageURL),
      directorName: new DirectorName(movieData.directorName),
      score: new Score(movieData.score),
      genre: new Genre(movieData.genre),
      duration: movieData.duration ? new Duration(movieData.duration) : undefined,
      releaseDate: new ReleaseDate(movieData.releaseDate),
      createdAt: new Date(),
      updatedAt: new Date(),
      platforms: movieData.platforms,
    });
  }

  public toPrimitives(): IMoviePrimitivesSchema {
    return {
      id: this.id,
      title: this.title.value,
      slug: this.slug.value,
      imageURL: this.imageURL.value,
      directorName: this.directorName.value,
      score: this.score.value,
      genre: this.genre.value,
      duration: this.duration?.value,
      releaseDate: this.releaseDate.value,
      createdAt: this.schema.createdAt,
      updatedAt: this.schema.updatedAt,
      platforms: this.schema.platforms.map((platform) => platform.toPrimitives()),
    };
  }
}
