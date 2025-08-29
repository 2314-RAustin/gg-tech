import {
  Title,
  Score,
  Slug,
  DirectorName,
  ImageURL,
  Genre,
  Duration,
  ReleaseDate,
} from '@catalog/domain/movie/vos';
import { GenreType } from '@catalog/domain/movie/vos/genre.vo';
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
