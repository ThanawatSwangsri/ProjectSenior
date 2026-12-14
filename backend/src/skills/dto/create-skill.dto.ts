import { IsNotEmpty, IsString, MaxLength } from 'class-validator';

export class CreateSkillDto {
  @IsString()
  @IsNotEmpty({ message: 'Skill name is required.' })
  @MaxLength(100)
  name: string;

  @IsString()
  @IsNotEmpty({ message: 'Skill category is required.' })
  @MaxLength(100)
  category: string;
}
