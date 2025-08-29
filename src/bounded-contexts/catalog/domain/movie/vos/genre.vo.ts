import ValidationDomainException from '@common/domain/exceptions/validation.exception';
import { EnumValueObject } from '@common/domain/value-object/primitives/enum-value-object';

export const SUPPORTED_GENRES = [
  'Action',
  'Comedy',
  'Drama',
  'Horror',
  'Romance',
  'Thriller',
  'Adventure',
  'Animation',
  'Documentary',
  'Fantasy',
  'Mystery',
  'Science Fiction',
  'Crime',
  'Family',
  'Musical',
  'War',
  'Western',
  'Biography',
  'History',
  'Sport',
] as const;

export type GenreType = (typeof SUPPORTED_GENRES)[number];

export class Genre extends EnumValueObject<GenreType> {
  constructor(value: GenreType) {
    super(value, Array.from(SUPPORTED_GENRES));
  }

  get value(): GenreType {
    return this._value;
  }

  protected throwErrorForInvalidValue(value: GenreType): void {
    throw new ValidationDomainException(
      'InvalidGenre',
      `The genre <${String(value)}> is not supported. Supported genres: ${SUPPORTED_GENRES.join(', ')}`,
    );
  }
}
