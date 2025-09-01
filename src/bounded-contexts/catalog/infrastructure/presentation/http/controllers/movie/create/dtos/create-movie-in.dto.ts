import { SUPPORTED_GENRES, GenreType } from '@catalog/domain/movie/vos/genre.vo';
import {
  ArrayNotEmpty,
  IsArray,
  IsIn,
  IsISO8601,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  IsUrl,
  Max,
  Min,
} from 'class-validator';

export class CreateMovieDto {
  @IsString()
  @IsNotEmpty()
  title: string;

  @IsString()
  @IsNotEmpty()
  slug: string;

  @IsString()
  @IsNotEmpty()
  directorName: string;

  @IsUrl()
  imageURL: string;

  @IsNumber()
  @Min(0)
  @Max(10)
  score: number;

  @IsString()
  @IsIn(SUPPORTED_GENRES, {
    message: `Genre must be one of: ${SUPPORTED_GENRES.join(', ')}`,
  })
  genre: GenreType;

  @IsISO8601()
  releaseDate: string;

  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(600)
  duration?: number;

  @IsArray()
  @ArrayNotEmpty()
  @IsString({ each: true })
  platformIds: string[];
}
