import { InvalidGenreException } from '@catalog/domain/movie/exceptions/invalid-genre.exception';

import { EnumValueObject } from '@common/domain/value-object/primitives/enum-value-object';

export const SUPPORTED_GENRES = [
  'Action',
  'Adventure',
  'Animation',
  'Biography',
  'Comedy',
  'Crime',
  'Documentary',
  'Drama',
  'Family',
  'Fantasy',
  'History',
  'Horror',
  'Musical',
  'Mystery',
  'Romance',
  'Science Fiction',
  'Sport',
  'Thriller',
  'War',
  'Western',
] as const;

export type GenreType = (typeof SUPPORTED_GENRES)[number];

// Business rules for movie genres
export class Genre extends EnumValueObject<GenreType> {
  constructor(value: GenreType) {
    super(value, Array.from(SUPPORTED_GENRES));
    this.ensureValidGenre(value);
  }

  get value(): GenreType {
    return this._value;
  }

  private ensureValidGenre(value: GenreType): void {
    this.ensureIsRequired(value);
    this.ensureIsValidGenreType(value);
  }

  private ensureIsRequired(value: GenreType): void {
    if (!value || (typeof value === 'string' && value.trim().length === 0)) {
      throw new InvalidGenreException('The movie genre is required and cannot be empty.');
    }
  }

  private ensureIsValidGenreType(value: GenreType): void {
    if (!SUPPORTED_GENRES.includes(value)) {
      throw new InvalidGenreException(
        `The genre "${String(value)}" is not supported. Supported genres: ${SUPPORTED_GENRES.join(', ')}`,
      );
    }
  }

  protected throwErrorForInvalidValue(value: GenreType): void {
    throw new InvalidGenreException(
      `The genre "${String(value)}" is not supported. Supported genres: ${SUPPORTED_GENRES.join(', ')}`,
    );
  }

  // Helper methods for business logic
  public isActionGenre(): boolean {
    return this._value === 'Action' || this._value === 'Adventure' || this._value === 'Thriller';
  }

  public isDramaGenre(): boolean {
    return this._value === 'Drama' || this._value === 'Romance' || this._value === 'Biography';
  }

  public isComedyGenre(): boolean {
    return this._value === 'Comedy' || this._value === 'Family' || this._value === 'Animation';
  }

  public isHorrorGenre(): boolean {
    return this._value === 'Horror' || this._value === 'Mystery' || this._value === 'Thriller';
  }

  public isDocumentaryGenre(): boolean {
    return (
      this._value === 'Documentary' || this._value === 'Biography' || this._value === 'History'
    );
  }

  public requiresAgeRestriction(): boolean {
    return ['Horror', 'Crime', 'War', 'Thriller'].includes(this._value);
  }

  public isSuitableForChildren(): boolean {
    return ['Family', 'Animation', 'Comedy', 'Fantasy'].includes(this._value);
  }
}
