import { ICommand } from '@nestjs/cqrs';

export interface IUpdateMoviePlatformsParams {
  movieId: string;
  platformIds: string[];
}

export class UpdateMoviePlatformsCommand implements ICommand {
  public readonly movieId: string;
  public readonly platformIds: string[];

  constructor(params: IUpdateMoviePlatformsParams) {
    this.movieId = params.movieId;
    this.platformIds = params.platformIds;
  }
}
