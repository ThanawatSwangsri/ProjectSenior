import { Type } from 'class-transformer';
import { ArrayMinSize, IsArray, ValidateNested } from 'class-validator';
import { CareerSkillRequirementDto } from './career-skill-requirement.dto';

export class UpsertCareerSkillsDto {
  @IsArray({ message: 'skills must be an array of career skill requirements.' })
  @ArrayMinSize(1, { message: 'At least one skill requirement must be provided.' })
  @ValidateNested({ each: true })
  @Type(() => CareerSkillRequirementDto)
  skills: CareerSkillRequirementDto[];
}
