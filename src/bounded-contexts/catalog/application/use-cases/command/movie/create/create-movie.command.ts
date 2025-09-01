import { GenreType } from '@catalog/domain/movie/vos/genre.vo';
import { ICommand } from '@nestjs/cqrs';

export class CreateMovieCommand implements ICommand {
  public readonly title: string;
  public readonly slug: string;
  public readonly directorName: string;
  public readonly imageURL: string;
  public readonly score: number;
  public readonly genre: GenreType;
  public readonly releaseDate: Date;
  public readonly platformIds: string[];
  public readonly duration?: number;
  constructor(props: CreateMovieCommand) {
    Object.assign(this, props);
  }
}
