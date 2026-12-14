import { IsInt, IsNotEmpty, IsOptional, IsString, MaxLength, Min } from 'class-validator';

export class UpdateCareerDto {
  @IsOptional()
  @IsString()
  @IsNotEmpty({ message: 'Career title cannot be empty.' })
  @MaxLength(150)
  title?: string;

  @IsOptional()
  @IsString()
  @IsNotEmpty({ message: 'Career description cannot be empty.' })
  description?: string;

  @IsOptional()
  @IsInt({ message: 'avgSalary must be an integer.' })
  @Min(0, { message: 'avgSalary cannot be negative.' })
  avgSalary?: number;
}
