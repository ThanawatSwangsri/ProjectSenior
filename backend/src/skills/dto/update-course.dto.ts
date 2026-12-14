import {
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUrl,
  IsUUID,
  Max,
  MaxLength,
  Min,
} from 'class-validator';

export class UpdateCourseDto {
  @IsOptional()
  @IsString()
  @IsNotEmpty({ message: 'Course title cannot be empty.' })
  @MaxLength(200)
  title?: string;

  @IsOptional()
  @IsString()
  @IsNotEmpty({ message: 'Course provider cannot be empty.' })
  @MaxLength(100)
  provider?: string;

  @IsOptional()
  @IsUrl({}, { message: 'Course URL must be a valid URL.' })
  url?: string;

  @IsOptional()
  @IsInt({ message: 'targetLevel must be an integer between 1 and 5.' })
  @Min(1, { message: 'targetLevel must be at least 1.' })
  @Max(5, { message: 'targetLevel must not exceed 5.' })
  targetLevel?: number;

  @IsOptional()
  @IsUUID('4', { message: 'skillId must be a valid UUID.' })
  skillId?: string;
}
