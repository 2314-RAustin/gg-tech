export interface IMoviePayload {
  title: string;
  slug: string;
  directorName: string;
  genre: string;
  score: number;
  duration?: number;
  imageURL: string;
  releaseDate: string;
  platformIds: string[];
}

export type PartialMoviePayloadType = Partial<IMoviePayload>;

export interface IUpdateMoviePayload {
  title?: string;
  slug?: string;
  directorName?: string;
  genre?: string;
  score?: number;
  duration?: number;
  imageURL?: string;
  releaseDate?: string;
  platformIds?: string[];
}

export interface IPlatformPayload {
  title: string;
  url: string;
  countryOfOrigin: string;
  description: string;
  launchDate?: string;
}

export type PartialPlatformPayloadType = Partial<IPlatformPayload>;

export interface IUpdatePlatformPayload {
  title?: string;
  description?: string;
  status?: string;
}
