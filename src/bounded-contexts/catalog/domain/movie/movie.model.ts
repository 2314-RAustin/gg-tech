import { InvalidMovieSchemaException } from '@catalog/domain/movie/exceptions/invalid-movie-schema.exception';
import { MovieRequiresPlatformsException } from '@catalog/domain/movie/exceptions/movie-requires-platforms.exception';
import {
  IMovieModelSchema,
  ICreateMovieSchema,
  IMoviePrimitivesSchema,
} from '@catalog/domain/movie/schemas/movie.schema';
import { DirectorName } from '@catalog/domain/movie/vos/director-name.vo';
import { Duration } from '@catalog/domain/movie/vos/duration.vo';
import { Genre, GenreType } from '@catalog/domain/movie/vos/genre.vo';
import { ImageURL } from '@catalog/domain/movie/vos/image-url.vo';
import { ReleaseDate } from '@catalog/domain/movie/vos/release-date.vo';
import { Score } from '@catalog/domain/movie/vos/score.vo';
import { Slug } from '@catalog/domain/movie/vos/slug.vo';
import { Title } from '@catalog/domain/movie/vos/title.vo';
import { Platform } from '@catalog/domain/platform/platform.model';

export class Movie {
  public readonly schema: IMovieModelSchema = {} as IMovieModelSchema;

  constructor(schema: IMovieModelSchema) {
    if (!schema || typeof schema !== 'object') {
      throw new InvalidMovieSchemaException('Invalid MovieModelSchema provided');
    }

    this.hydrate(schema);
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

  get platformIds(): string[] {
    return this.schema.platforms.map((platform) => platform.id);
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

  public usePlatforms(platforms: Platform[]): void {
    this.schema.platforms = platforms;
  }

  public update(updateData: {
    title?: string;
    slug?: string;
    directorName?: string;
    imageURL?: string;
    score?: number;
    genre?: GenreType;
    releaseDate?: Date;
    duration?: number;
  }): void {
    if (updateData.title) {
      this.schema.title = new Title(updateData.title);
    }

    if (updateData.slug) {
      this.schema.slug = new Slug(updateData.slug);
    }

    if (updateData.directorName) {
      this.schema.directorName = new DirectorName(updateData.directorName);
    }

    if (updateData.imageURL) {
      this.schema.imageURL = new ImageURL(updateData.imageURL);
    }

    if (updateData.score !== undefined) {
      this.schema.score = new Score(updateData.score);
    }

    if (updateData.genre) {
      this.schema.genre = new Genre(updateData.genre);
    }

    if (updateData.releaseDate) {
      this.schema.releaseDate = new ReleaseDate(updateData.releaseDate);
    }

    if (updateData.duration !== undefined) {
      this.schema.duration = updateData.duration ? new Duration(updateData.duration) : undefined;
    }

    this.schema.updatedAt = new Date();
  }

  public updatePlatforms(platforms: Platform[]): void {
    if (platforms.length === 0) {
      throw new MovieRequiresPlatformsException(
        'A movie must be associated with at least one platform',
      );
    }

    this.schema.platforms = platforms;
    this.schema.updatedAt = new Date();
  }

  private hydrate(schema: IMovieModelSchema): void {
    this.schema.id = schema.id;
    this.schema.title = schema.title;
    this.schema.slug = schema.slug;
    this.schema.imageURL = schema.imageURL;
    this.schema.directorName = schema.directorName;
    this.schema.score = schema.score;
    this.schema.genre = schema.genre;
    this.schema.duration = schema.duration;
    this.schema.releaseDate = schema.releaseDate;
    this.schema.createdAt = schema.createdAt;
    this.schema.updatedAt = schema.updatedAt;
    this.schema.platforms = schema.platforms;

    if (schema.platforms.length === 0) {
      throw new MovieRequiresPlatformsException(
        'A movie must be associated with at least one platform to be created',
      );
    }
  }
}
