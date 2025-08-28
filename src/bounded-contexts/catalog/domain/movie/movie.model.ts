import {
  IMovieModelSchema,
  ICreateMovieSchema,
  IMoviePrimitivesSchema,
} from '@catalog/domain/movie/schemas/movie.schema';
import { Title, Slug, ImageURL, DirectorName, Score } from '@catalog/domain/movie/vos';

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

  // Methods
  static create(movie: ICreateMovieSchema): Movie {
    return new Movie({
      id: movie.id,
      title: new Title(movie.title),
      slug: new Slug(movie.slug),
      imageURL: new ImageURL(movie.imageURL),
      directorName: new DirectorName(movie.directorName),
      score: new Score(movie.score),
      createdAt: new Date(),
      updatedAt: new Date(),
      platforms: movie.platforms,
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
      createdAt: this.schema.createdAt,
      updatedAt: this.schema.updatedAt,
      platforms: this.schema.platforms.map((platform) => platform.toPrimitives()),
    };
  }
}
