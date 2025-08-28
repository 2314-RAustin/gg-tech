import {
  MOVIE_ORDER_BY_VALUES,
  MovieOrderByType,
} from '@catalog/application/use-cases/queries/movie/paginate/paginate-movies.query';
import {
  IsDefined,
  IsIn,
  IsISO8601,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  ValidateIf,
} from 'class-validator';

import { InputPaginationDto } from '@common/infrastructure/dtos/pagination-options/input-pagination.dto';

export class PaginateMovieInDto extends InputPaginationDto {
  @IsOptional()
  @IsIn(MOVIE_ORDER_BY_VALUES, {
    message: `The orderBy field must be one of the following values: ${MOVIE_ORDER_BY_VALUES.join(', ')}`,
  })
  public readonly orderBy?: MovieOrderByType = MOVIE_ORDER_BY_VALUES[0];

  @IsOptional()
  @IsString()
  public readonly id?: string;

  @IsOptional()
  @IsString()
  public readonly title?: string;

  @IsOptional()
  @IsString()
  public readonly directorName?: string;

  @IsOptional()
  @IsString()
  public readonly slug?: string;

  @IsOptional()
  @IsNumber()
  public readonly score?: number;

  @ValidateIf((o: PaginateMovieInDto): boolean => o.createdAtTo !== undefined)
  @IsDefined({ message: 'createdAtTo is required when createdAtTo is present' })
  @IsISO8601()
  @IsOptional()
  @IsNotEmpty()
  public readonly createdAtFrom?: string;

  @ValidateIf((o: PaginateMovieInDto): boolean => o.createdAtFrom !== undefined)
  @IsDefined({ message: 'createdAtFrom is required when createdAtFrom is present' })
  @IsISO8601()
  @IsOptional()
  @IsNotEmpty()
  public readonly createdAtTo?: string;
}
