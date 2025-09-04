export interface IGetMovieParams {
  id: string;
  includePlatforms?: boolean;
}

export class GetMovieQuery {
  public readonly id: string;
  public readonly includePlatforms: boolean;

  constructor(params: IGetMovieParams) {
    this.id = params.id;
    this.includePlatforms = params.includePlatforms ?? false;
  }
}
