import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateCourseDto } from './dto/create-course.dto';
import { CreateSkillDto } from './dto/create-skill.dto';
import { UpdateCourseDto } from './dto/update-course.dto';
import { UpdateSkillDto } from './dto/update-skill.dto';

export interface CourseView {
  id: string;
  title: string;
  provider: string;
  url: string;
  targetLevel: number;
  skillId: string;
  skillName?: string;
}

export interface SkillSummary {
  id: string;
  name: string;
  category: string;
  courses?: CourseView[];
}

@Injectable()
export class SkillsService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Lists all cataloged computer science skills ordered by category and name.
   */
  async findAll(): Promise<SkillSummary[]> {
    return this.prisma.skill.findMany({
      select: {
        id: true,
        name: true,
        category: true,
        courses: {
          select: {
            id: true,
            title: true,
            provider: true,
            url: true,
            targetLevel: true,
            skillId: true,
          },
          orderBy: { targetLevel: 'asc' },
        },
      },
      orderBy: [{ category: 'asc' }, { name: 'asc' }],
    });
  }

  /**
   * Retrieves a single skill by UUID along with its associated courses.
   */
  async findOne(id: string): Promise<SkillSummary> {
    const skill = await this.prisma.skill.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        category: true,
        courses: {
          select: {
            id: true,
            title: true,
            provider: true,
            url: true,
            targetLevel: true,
            skillId: true,
          },
          orderBy: { targetLevel: 'asc' },
        },
      },
    });

    if (!skill) {
      throw new NotFoundException(`Skill with id "${id}" was not found.`);
    }

    return skill;
  }

  /**
   * Creates a new skill in the catalog (ADMIN only).
   */
  async create(dto: CreateSkillDto): Promise<SkillSummary> {
    const normalizedName = dto.name.trim();
    const existing = await this.prisma.skill.findUnique({
      where: { name: normalizedName },
    });
    if (existing) {
      throw new ConflictException(`Skill "${normalizedName}" already exists.`);
    }

    return this.prisma.skill.create({
      data: {
        name: normalizedName,
        category: dto.category.trim(),
      },
      select: {
        id: true,
        name: true,
        category: true,
      },
    });
  }

  /**
   * Updates an existing skill by UUID (ADMIN only).
   */
  async update(id: string, dto: UpdateSkillDto): Promise<SkillSummary> {
    const existing = await this.prisma.skill.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException(`Skill with id "${id}" was not found.`);
    }

    const normalizedName = dto.name?.trim();
    if (normalizedName && normalizedName !== existing.name) {
      const duplicate = await this.prisma.skill.findUnique({
        where: { name: normalizedName },
      });
      if (duplicate) {
        throw new ConflictException(`Skill "${normalizedName}" already exists.`);
      }
    }

    return this.prisma.skill.update({
      where: { id },
      data: {
        name: normalizedName ?? undefined,
        category: dto.category?.trim() ?? undefined,
      },
      select: {
        id: true,
        name: true,
        category: true,
      },
    });
  }

  /**
   * Deletes a skill by UUID (ADMIN only).
   */
  async remove(id: string): Promise<{ deleted: true; id: string }> {
    const existing = await this.prisma.skill.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException(`Skill with id "${id}" was not found.`);
    }

    await this.prisma.skill.delete({ where: { id } });
    return { deleted: true, id };
  }

  /**
   * Lists all courses ordered by skill name and target level.
   */
  async findAllCourses(): Promise<CourseView[]> {
    const courses = await this.prisma.course.findMany({
      include: {
        skill: {
          select: { name: true },
        },
      },
      orderBy: [{ skill: { name: 'asc' } }, { targetLevel: 'asc' }],
    });

    return courses.map((course) => ({
      id: course.id,
      title: course.title,
      provider: course.provider,
      url: course.url,
      targetLevel: course.targetLevel,
      skillId: course.skillId,
      skillName: course.skill.name,
    }));
  }

  /**
   * Creates a new recommended course linked to an existing skill (ADMIN only).
   */
  async createCourse(dto: CreateCourseDto): Promise<CourseView> {
    const skill = await this.prisma.skill.findUnique({
      where: { id: dto.skillId },
    });
    if (!skill) {
      throw new NotFoundException(`Skill with id "${dto.skillId}" was not found.`);
    }

    const created = await this.prisma.course.create({
      data: {
        title: dto.title.trim(),
        provider: dto.provider.trim(),
        url: dto.url.trim(),
        targetLevel: dto.targetLevel,
        skillId: dto.skillId,
      },
    });

    return {
      ...created,
      skillName: skill.name,
    };
  }

  /**
   * Updates an existing course by UUID (ADMIN only).
   */
  async updateCourse(id: string, dto: UpdateCourseDto): Promise<CourseView> {
    const existing = await this.prisma.course.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException(`Course with id "${id}" was not found.`);
    }

    if (dto.skillId) {
      const targetSkill = await this.prisma.skill.findUnique({
        where: { id: dto.skillId },
      });
      if (!targetSkill) {
        throw new NotFoundException(`Skill with id "${dto.skillId}" was not found.`);
      }
    }

    const updated = await this.prisma.course.update({
      where: { id },
      data: {
        title: dto.title?.trim() ?? undefined,
        provider: dto.provider?.trim() ?? undefined,
        url: dto.url?.trim() ?? undefined,
        targetLevel: dto.targetLevel ?? undefined,
        skillId: dto.skillId ?? undefined,
      },
      include: {
        skill: {
          select: { name: true },
        },
      },
    });

    return {
      id: updated.id,
      title: updated.title,
      provider: updated.provider,
      url: updated.url,
      targetLevel: updated.targetLevel,
      skillId: updated.skillId,
      skillName: updated.skill.name,
    };
  }

  /**
   * Deletes a course by UUID (ADMIN only).
   */
  async removeCourse(id: string): Promise<{ deleted: true; id: string }> {
    const existing = await this.prisma.course.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException(`Course with id "${id}" was not found.`);
    }

    await this.prisma.course.delete({ where: { id } });
    return { deleted: true, id };
  }
}
