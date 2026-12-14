import { Module } from '@nestjs/common';
import { CoursesController } from './courses.controller';
import { SkillsController } from './skills.controller';
import { SkillsService } from './skills.service';

@Module({
  controllers: [SkillsController, CoursesController],
  providers: [SkillsService],
  exports: [SkillsService],
})
export class SkillsModule {}
