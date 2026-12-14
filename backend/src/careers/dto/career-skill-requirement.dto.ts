import { IsInt, IsNumber, IsUUID, Max, Min } from 'class-validator';

export class CareerSkillRequirementDto {
  @IsUUID('4', { message: 'skillId must be a valid UUID.' })
  skillId: string;

  @IsInt({ message: 'requiredLevel must be an integer between 1 and 5.' })
  @Min(1, { message: 'requiredLevel must be at least 1.' })
  @Max(5, { message: 'requiredLevel must not exceed 5.' })
  requiredLevel: number;

  @IsNumber({}, { message: 'weight must be a valid number.' })
  @Min(0.1, { message: 'weight must be at least 0.1.' })
  @Max(10, { message: 'weight must not exceed 10.' })
  weight: number;
}
