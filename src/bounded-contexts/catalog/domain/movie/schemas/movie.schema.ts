import { Title, Score, Slug, DirectorName, ImageURL } from '@catalog/domain/movie/vos';
import { Platform } from '@catalog/domain/platform/platform.model';
import { IPlatformPrimitivesSchema } from '@catalog/domain/platform/schemas/platform-primitives.schema';

export interface ICreateMovieSchema {
  id: string;
  title: string;
  slug: string;
  directorName: string;
  imageURL: string;
  score: number;
  platforms: Platform[];
}

export interface IMoviePrimitivesSchema {
  id: string;
  title: string;
  slug: string;
  imageURL: string;
  directorName: string;
  score: number;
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
  createdAt: Date;
  updatedAt: Date;
  platforms: Platform[];
}
