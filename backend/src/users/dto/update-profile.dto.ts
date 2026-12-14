import {
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
} from 'class-validator';

export class UpdateProfileDto {
  @IsOptional()
  @IsString()
  @IsNotEmpty({ message: 'Full name cannot be empty.' })
  @MaxLength(120)
  fullName?: string;

  @IsOptional()
  @IsString()
  @MaxLength(30)
  studentId?: string;

  @IsOptional()
  @IsInt({ message: 'Academic year must be an integer.' })
  @Min(1, { message: 'Academic year must be between 1 and 4.' })
  @Max(4, { message: 'Academic year must be between 1 and 4.' })
  year?: number;

  @IsOptional()
  @IsNumber({}, { message: 'GPA must be a valid number.' })
  @Min(0)
  @Max(4)
  gpa?: number;
}
