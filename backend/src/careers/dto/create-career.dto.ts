import { Type } from 'class-transformer';
import {
  IsArray,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  Min,
  ValidateNested,
} from 'class-validator';
import { CareerSkillRequirementDto } from './career-skill-requirement.dto';

export class CreateCareerDto {
  @IsString()
  @IsNotEmpty({ message: 'Career title is required.' })
  @MaxLength(150)
  title: string;

  @IsString()
  @IsNotEmpty({ message: 'Career description is required.' })
  description: string;

  @IsInt({ message: 'avgSalary must be an integer.' })
  @Min(0, { message: 'avgSalary cannot be negative.' })
  avgSalary: number;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CareerSkillRequirementDto)
  skills?: CareerSkillRequirementDto[];
}
