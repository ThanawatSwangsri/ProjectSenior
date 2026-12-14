import { IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';

export class UpdateSkillDto {
  @IsOptional()
  @IsString()
  @IsNotEmpty({ message: 'Skill name cannot be empty.' })
  @MaxLength(100)
  name?: string;

  @IsOptional()
  @IsString()
  @IsNotEmpty({ message: 'Skill category cannot be empty.' })
  @MaxLength(100)
  category?: string;
}
