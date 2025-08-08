import { Title, Score, Slug, DirectorName, ImageURL } from '@catalog/domain/movie/vos';

export interface ICreateMovieSchema {
  title: string;
  slug: string;
  directorName: string;
  imageURL: string;
  score: number;
}

export interface IMoviePrimitivesSchema {
  id: string;
  title: string;
  slug: string;
  imageURL: string;
  directorName: string;
  score: number;
}

export interface IMovieModelSchema {
  id?: string;
  title: Title;
  slug: Slug;
  imageURL: ImageURL;
  directorName: DirectorName;
  score: Score;
  createdAt: Date;
  updatedAt: Date;
}
