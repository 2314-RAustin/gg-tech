import { IsString, IsNotEmpty, IsUrl } from 'class-validator';

export class CreatePlatformDto {
  @IsString()
  @IsNotEmpty()
  title: string;

  @IsUrl()
  iconURL: string;
}
