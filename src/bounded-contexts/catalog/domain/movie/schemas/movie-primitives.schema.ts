import {
  Title,
  Score,
  Slug,
  DirectorName,
  ImageURL,
} from '@catalog/domain/movie/vos';

export interface MoviePrimitivesSchema {
  id: string;
  title: string;
  slug: string;
  imageURL: string;
  directorName: string;
  score: number;
}

export interface MovieModelSchema {
  id: string;
  title: Title;
  slug: Slug;
  imageURL: ImageURL;
  directorName: DirectorName;
  score: Score;
  createdAt: Date;
  updatedAt: Date;
}
