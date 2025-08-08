import { ICommand } from '@nestjs/cqrs';

export class CreateMovieCommand implements ICommand {
  constructor(
    public readonly title: string,
    public readonly slug: string,
    public readonly directorName: string,
    public readonly imageURL: string,
    public readonly score: number,
  ) {}
}
