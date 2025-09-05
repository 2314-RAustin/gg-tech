import { GenreType } from '@catalog/domain/movie/vos/genre.vo';
import { ICommand } from '@nestjs/cqrs';

export interface IUpdateMovieParams {
  id: string;
  title?: string;
  slug?: string;
  directorName?: string;
  imageURL?: string;
  score?: number;
  genre?: GenreType;
  releaseDate?: Date;
  duration?: number;
}

export class UpdateMovieCommand implements ICommand {
  public readonly id: string;
  public readonly title?: string;
  public readonly slug?: string;
  public readonly directorName?: string;
  public readonly imageURL?: string;
  public readonly score?: number;
  public readonly genre?: GenreType;
  public readonly releaseDate?: Date;
  public readonly duration?: number;

  constructor(params: IUpdateMovieParams) {
    Object.assign(this, params);
  }
}
