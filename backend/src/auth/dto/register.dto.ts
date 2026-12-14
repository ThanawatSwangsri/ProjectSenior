import {
  IsEmail,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';

export class RegisterDto {
  @IsEmail({}, { message: 'Please provide a valid email address.' })
  email: string;

  @IsString()
  @MinLength(6, { message: 'Password must be at least 6 characters long.' })
  @MaxLength(72, { message: 'Password must not exceed 72 characters.' })
  password: string;

  @IsString()
  @IsNotEmpty({ message: 'Full name is required.' })
  @MaxLength(120)
  fullName: string;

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
