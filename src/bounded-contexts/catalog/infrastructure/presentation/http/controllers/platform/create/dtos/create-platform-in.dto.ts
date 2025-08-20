/* eslint-disable @typescript-eslint/naming-convention */
import { SUPPORTED_COUNTRIES } from '@catalog/domain/constants/general-rules';
import { IsValidDateRange } from '@catalog/infrastructure/presentation/validators/date-range.validator';
import { IsValidDescription } from '@catalog/infrastructure/presentation/validators/description.validator';
import { Transform, Type } from 'class-transformer';
import {
  IsString,
  IsNotEmpty,
  IsUrl,
  IsOptional,
  IsDateString,
  Length,
  Matches,
  ValidateIf,
  IsIn,
} from 'class-validator';

export class CreatePlatformInDto {
  @IsString()
  @IsNotEmpty({ message: 'Platform title cannot be empty' })
  @Length(2, 100, {
    message: 'Platform title must be between 2 and 100 characters',
  })
  title: string;

  @IsString()
  @IsNotEmpty({ message: 'Platform URL cannot be empty' })
  @Matches(/^https:\/\/.+/, {
    message: 'Platform URL must start with https://',
  })
  @IsUrl(
    {
      require_protocol: true,
      require_host: true,
      protocols: ['https'],
    },
    { message: 'Platform URL must be a valid HTTPS URL' },
  )
  url: string;

  @IsOptional()
  @IsString()
  @ValidateIf(
    (obj: CreatePlatformInDto) => obj.countryOfOrigin !== undefined && obj.countryOfOrigin !== null,
  )
  @IsNotEmpty({ message: 'Country cannot be empty if provided' })
  @IsIn(SUPPORTED_COUNTRIES, {
    message: `Country must be one of: ${SUPPORTED_COUNTRIES.join(', ')}`,
  })
  countryOfOrigin?: string;

  @IsOptional()
  @IsDateString(
    {},
    {
      message: 'Launch date must be a valid date in ISO format (YYYY-MM-DD)',
    },
  )
  @IsValidDateRange()
  @Type(() => Date)
  launchDate?: Date;

  @IsOptional()
  @IsString()
  @ValidateIf(
    (obj: CreatePlatformInDto) => obj.description !== undefined && obj.description !== null,
  )
  @IsNotEmpty({ message: 'Description cannot be empty if provided' })
  @Length(10, 500, {
    message: 'Platform description must be between 10 and 500 characters',
  })
  @IsValidDescription()
  @Transform(({ value }: { value: unknown }) => {
    if (!value) return value;
    if (typeof value === 'string') {
      return value.trim();
    }
    return value;
  })
  description?: string;
}
