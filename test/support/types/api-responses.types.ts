export interface IValidationError {
  field: string;
  constraints: Record<string, string>;
}

export interface IValidationErrorResponse {
  body: {
    error: {
      message: string;
      errors: IValidationError[];
    };
  };
}

export interface IErrorResponse {
  body: {
    message: string;
    statusCode: number;
    timestamp: string;
    path: string;
  };
}

export interface ISuccessResponse<T = unknown> {
  body: {
    data: T;
    statusCode: number;
    timestamp: string;
    path: string;
    errors: Record<string, unknown>;
  };
}

import { IPlatformPrimitivesSchema } from '@catalog/domain/platform/schemas/platform-primitives.schema';

export interface IMovieResponse {
  id: string;
  title: string;
  slug: string;
  directorName: string;
  imageURL: string;
  score: number;
  genre: string;
  releaseDate: Date;
  duration?: number;
  createdAt: Date;
  updatedAt: Date;
  platforms?: IPlatformPrimitivesSchema[];
}

export interface IUpdateMovieResponse {
  id: string;
  title: string;
  slug: string;
  directorName: string;
  imageURL: string;
  score: number;
  genre: string;
  releaseDate: Date;
  duration?: number;
  createdAt: Date;
  updatedAt: Date;
  platforms: IPlatformPrimitivesSchema[];
}

export interface IPlatformResponse {
  id: string;
  title: string;
  iconURL: string;
  countryOfOrigin: string;
  description: string;
  launchDate?: Date;
  status: string;
  createdAt: Date;
  updatedAt: Date;
}
