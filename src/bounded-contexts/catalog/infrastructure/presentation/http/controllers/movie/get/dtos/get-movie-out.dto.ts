import { Movie } from '@catalog/domain/movie/movie.model';

export class GetMovieOutDto {
  public readonly id: string;
  public readonly title: string;
  public readonly slug: string;
  public readonly imageURL: string;
  public readonly directorName: string;
  public readonly score: number;
  public readonly genre: string;
  public readonly duration?: number;
  public readonly releaseDate: Date;
  public readonly platformIds: string[];
  public readonly platforms?: Array<{
    id: string;
    title: string;
    iconURL: string;
    countryOfOrigin?: string;
    launchDate?: Date | string;
    description?: string;
    status?: string;
  }>;
  public readonly createdAt: Date;
  public readonly updatedAt: Date;

  constructor(movie: Movie, includePlatforms: boolean = false) {
    const primitives = movie.toPrimitives();

    this.id = primitives.id;
    this.title = primitives.title;
    this.slug = primitives.slug;
    this.imageURL = primitives.imageURL;
    this.directorName = primitives.directorName;
    this.score = primitives.score;
    this.genre = primitives.genre;
    this.duration = primitives.duration;
    this.releaseDate = primitives.releaseDate;
    this.platformIds = movie.platforms.map((platform) => platform.id);
    this.createdAt = primitives.createdAt;
    this.updatedAt = primitives.updatedAt;

    // Only include platform details if requested
    if (includePlatforms) {
      this.platforms = primitives.platforms;
    }
  }
}
