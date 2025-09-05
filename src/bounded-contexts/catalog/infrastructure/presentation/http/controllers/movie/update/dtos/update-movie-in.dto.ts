import { SUPPORTED_GENRES, GenreType } from '@catalog/domain/movie/vos/genre.vo';
import { Transform, Type } from 'class-transformer';
import {
  IsArray,
  IsISO8601,
  IsNumber,
  IsOptional,
  IsString,
  IsUrl,
  Max,
  MaxLength,
  Min,
  MinLength,
  Matches,
  IsIn,
  IsUUID,
} from 'class-validator';

export class UpdateMovieInDto {
  @IsOptional()
  @IsString()
  @MinLength(1)
  @MaxLength(100)
  @Matches(/^[a-zA-Z0-9\s\-'.,:!?]+$/, {
    message: 'Title contains invalid characters',
  })
  @Transform(({ value }: { value: string }) => value?.trim())
  public readonly title?: string;

  @IsOptional()
  @IsString()
  @MinLength(1)
  @MaxLength(150)
  @Matches(/^[a-z0-9-]+$/, {
    message: 'Slug must contain only lowercase letters, numbers, and hyphens',
  })
  public readonly slug?: string;

  @IsOptional()
  @IsString()
  @MinLength(1)
  @MaxLength(100)
  @Transform(({ value }: { value: string }) => value?.trim())
  public readonly directorName?: string;

  @IsOptional()
  @IsUrl({}, { message: 'Image URL must be a valid URL' })
  public readonly imageURL?: string;

  @IsOptional()
  @IsNumber({}, { message: 'Score must be a number' })
  @Min(0, { message: 'Score must be at least 0' })
  @Max(10, { message: 'Score must be at most 10' })
  @Type(() => Number)
  public readonly score?: number;

  @IsOptional()
  @IsIn(SUPPORTED_GENRES, {
    message: `Genre must be one of: ${SUPPORTED_GENRES.join(', ')}`,
  })
  public readonly genre?: GenreType;

  @IsOptional()
  @IsISO8601({}, { message: 'Release date must be a valid ISO 8601 date' })
  public readonly releaseDate?: string;

  @IsOptional()
  @IsNumber({}, { message: 'Duration must be a number' })
  @Min(1, { message: 'Duration must be at least 1 minute' })
  @Max(600, { message: 'Duration must be at most 600 minutes' })
  @Type(() => Number)
  public readonly duration?: number;

  @IsOptional()
  @IsArray({ message: 'Platform IDs must be an array' })
  @IsUUID('all', { each: true, message: 'Each platform ID must be a valid UUID' })
  public readonly platformIds?: string[];
}
