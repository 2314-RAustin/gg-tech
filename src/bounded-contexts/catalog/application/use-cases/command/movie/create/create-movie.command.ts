import { GenreType } from '@catalog/domain/movie/vos/genre.vo';
import { ICommand } from '@nestjs/cqrs';

export class CreateMovieCommand implements ICommand {
  constructor(
    public readonly title: string,
    public readonly slug: string,
    public readonly directorName: string,
    public readonly imageURL: string,
    public readonly score: number,
    public readonly genre: GenreType,
    public readonly releaseDate: Date,
    public readonly duration?: number,
    public readonly platformIds?: string[],
  ) {}
}
