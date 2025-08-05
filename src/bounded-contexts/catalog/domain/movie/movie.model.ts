import {
  MovieModelSchema,
  MoviePrimitivesSchema,
} from '@catalog/domain/movie/schemas/movie-primitives.schema';
import { Title, Slug, ImageURL, DirectorName, Score } from '@catalog/domain/movie/vos';

export class Movie {
  public readonly schema: MovieModelSchema;

  constructor(schema: MovieModelSchema) {
    if (!schema || typeof schema !== 'object' || !('id' in schema)) {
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
  static create(movie: MoviePrimitivesSchema): Movie {
    const movieSchema: MovieModelSchema = {
      id: movie.id,
      title: new Title(movie.title),
      slug: new Slug(movie.slug),
      imageURL: new ImageURL(movie.imageURL),
      directorName: new DirectorName(movie.directorName),
      score: new Score(movie.score),
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    return new Movie(movieSchema);
  }
}
