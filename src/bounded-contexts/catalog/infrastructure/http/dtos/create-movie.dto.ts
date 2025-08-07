
import { IsString, IsNotEmpty, IsUrl, IsNumber, Min, Max } from 'class-validator';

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
  imageUrl: string;

  @IsNumber()
  @Min(0)
  @Max(10)
  score: number;
}
