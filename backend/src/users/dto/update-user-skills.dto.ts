import { Type } from 'class-transformer';
import {
  ArrayMinSize,
  IsArray,
  IsInt,
  IsUUID,
  Max,
  Min,
  ValidateNested,
} from 'class-validator';

export class UserSkillItemDto {
  @IsUUID('4', { message: 'skillId must be a valid UUID.' })
  skillId: string;

  @IsInt({ message: 'proficiency must be an integer between 1 and 5.' })
  @Min(1, { message: 'proficiency must be at least 1.' })
  @Max(5, { message: 'proficiency must not exceed 5.' })
  proficiency: number;
}

export class BulkUpdateUserSkillsDto {
  @IsArray({ message: 'skills must be an array of skill items.' })
  @ArrayMinSize(1, { message: 'At least one skill item must be provided.' })
  @ValidateNested({ each: true })
  @Type(() => UserSkillItemDto)
  skills: UserSkillItemDto[];
}
