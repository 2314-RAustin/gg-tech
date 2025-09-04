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

export interface IMovieResponse {
  id: string;
  title: string;
  slug: string;
  directorName: string;
  genre: string;
  score: number;
  duration?: number;
  imageURL: string;
  releaseDate: string;
  createdAt: string;
  updatedAt: string;
  platforms?: unknown[];
}

export interface IPlatformResponse {
  id: string;
  title: string;
  iconURL: string;
  countryOfOrigin: string;
  description: string;
  launchDate?: string;
  createdAt: string;
  updatedAt: string;
}
