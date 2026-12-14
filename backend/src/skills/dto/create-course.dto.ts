import {
  IsInt,
  IsNotEmpty,
  IsString,
  IsUrl,
  IsUUID,
  Max,
  MaxLength,
  Min,
} from 'class-validator';

export class CreateCourseDto {
  @IsString()
  @IsNotEmpty({ message: 'Course title is required.' })
  @MaxLength(200)
  title: string;

  @IsString()
  @IsNotEmpty({ message: 'Course provider is required.' })
  @MaxLength(100)
  provider: string;

  @IsUrl({}, { message: 'Course URL must be a valid URL.' })
  url: string;

  @IsInt({ message: 'targetLevel must be an integer between 1 and 5.' })
  @Min(1, { message: 'targetLevel must be at least 1.' })
  @Max(5, { message: 'targetLevel must not exceed 5.' })
  targetLevel: number;

  @IsUUID('4', { message: 'skillId must be a valid UUID.' })
  skillId: string;
}
