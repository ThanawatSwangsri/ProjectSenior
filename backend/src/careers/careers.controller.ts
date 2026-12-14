import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Put,
  UseGuards,
} from '@nestjs/common';
import { Role } from '@prisma/client';
import { Roles } from '../common/decorators/roles.decorator';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { CareersService } from './careers.service';
import type { CareerView } from './careers.service';
import { CreateCareerDto } from './dto/create-career.dto';
import { UpdateCareerDto } from './dto/update-career.dto';
import { UpsertCareerSkillsDto } from './dto/upsert-career-skills.dto';

@Controller('careers')
export class CareersController {
  constructor(private readonly careersService: CareersService) {}

  @Get()
  findAll(): Promise<CareerView[]> {
    return this.careersService.findAll();
  }

  @Get(':id')
  findOne(@Param('id', new ParseUUIDPipe({ version: '4' })) id: string): Promise<CareerView> {
    return this.careersService.findOne(id);
  }

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  create(@Body() dto: CreateCareerDto): Promise<CareerView> {
    return this.careersService.create(dto);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  update(
    @Param('id', new ParseUUIDPipe({ version: '4' })) id: string,
    @Body() dto: UpdateCareerDto,
  ): Promise<CareerView> {
    return this.careersService.update(id, dto);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  remove(
    @Param('id', new ParseUUIDPipe({ version: '4' })) id: string,
  ): Promise<{ deleted: true; id: string }> {
    return this.careersService.remove(id);
  }

  @Put(':id/skills')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  upsertCareerSkills(
    @Param('id', new ParseUUIDPipe({ version: '4' })) id: string,
    @Body() dto: UpsertCareerSkillsDto,
  ): Promise<CareerView> {
    return this.careersService.upsertCareerSkills(id, dto);
  }

  @Delete(':id/skills/:skillId')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  removeCareerSkill(
    @Param('id', new ParseUUIDPipe({ version: '4' })) id: string,
    @Param('skillId', new ParseUUIDPipe({ version: '4' })) skillId: string,
  ): Promise<{ deleted: true; careerId: string; skillId: string }> {
    return this.careersService.removeCareerSkill(id, skillId);
  }
}
