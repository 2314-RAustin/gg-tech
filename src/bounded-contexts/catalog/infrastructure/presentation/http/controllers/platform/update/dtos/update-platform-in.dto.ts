import { PlatformStatusEnum } from '@catalog/domain/platform/vos/platform-status.vo';
import { IsValidDescription } from '@catalog/infrastructure/presentation/validators/description.validator';
import { Transform } from 'class-transformer';
import { IsOptional, IsString, IsEnum, IsNotEmpty, Length, ValidateIf } from 'class-validator';

// TODO: validate at least one of the three fields (title, description, status) is present
export class UpdatePlatformInDto {
  @IsOptional()
  @IsString()
  @IsNotEmpty({ message: 'Platform title cannot be empty' })
  @Length(2, 100, {
    message: 'Platform title must be between 2 and 100 characters',
  })
  title: string;

  @IsOptional()
  @IsString()
  @ValidateIf(
    (obj: UpdatePlatformInDto) => obj.description !== undefined && obj.description !== null,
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

  @IsOptional()
  @IsEnum(PlatformStatusEnum)
  status?: PlatformStatusEnum;
}
