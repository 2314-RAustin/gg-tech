import { DirectorName } from '@catalog/domain/movie/vos/director-name.vo';
import { Duration } from '@catalog/domain/movie/vos/duration.vo';
import { Genre, GenreType } from '@catalog/domain/movie/vos/genre.vo';
import { ImageURL } from '@catalog/domain/movie/vos/image-url.vo';
import { ReleaseDate } from '@catalog/domain/movie/vos/release-date.vo';
import { Score } from '@catalog/domain/movie/vos/score.vo';
import { Slug } from '@catalog/domain/movie/vos/slug.vo';
import { Title } from '@catalog/domain/movie/vos/title.vo';
import { Platform } from '@catalog/domain/platform/platform.model';
import { IPlatformPrimitivesSchema } from '@catalog/domain/platform/schemas/platform-primitives.schema';

export interface ICreateMovieSchema {
  title: string;
  slug: string;
  directorName: string;
  imageURL: string;
  score: number;
  genre: GenreType;
  duration?: number;
  releaseDate: Date;
  platformIds?: string[];
}

export interface IMoviePrimitivesSchema {
  id: string;
  title: string;
  slug: string;
  imageURL: string;
  directorName: string;
  score: number;
  genre: string;
  duration?: number;
  releaseDate: Date;
  createdAt: Date;
  updatedAt: Date;
  platforms: IPlatformPrimitivesSchema[];
}

export interface IMovieModelSchema {
  id: string;
  title: Title;
  slug: Slug;
  imageURL: ImageURL;
  directorName: DirectorName;
  score: Score;
  genre: Genre;
  duration?: Duration;
  releaseDate: ReleaseDate;
  createdAt: Date;
  updatedAt: Date;
  platforms: Platform[];
}
