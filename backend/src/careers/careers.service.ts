import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CareerSkillRequirementDto } from './dto/career-skill-requirement.dto';
import { CreateCareerDto } from './dto/create-career.dto';
import { UpdateCareerDto } from './dto/update-career.dto';
import { UpsertCareerSkillsDto } from './dto/upsert-career-skills.dto';

export interface CareerSkillView {
  skillId: string;
  skillName: string;
  category: string;
  requiredLevel: number;
  weight: number;
}

export interface CareerView {
  id: string;
  title: string;
  description: string;
  avgSalary: number;
  careerSkills: CareerSkillView[];
}

@Injectable()
export class CareersService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Lists all career profiles along with their required skills and weights.
   */
  async findAll(): Promise<CareerView[]> {
    const careers = await this.prisma.career.findMany({
      include: {
        careerSkills: {
          include: {
            skill: {
              select: { id: true, name: true, category: true },
            },
          },
          orderBy: { weight: 'desc' },
        },
      },
      orderBy: { title: 'asc' },
    });

    return careers.map((career) => this.toCareerView(career));
  }

  /**
   * Retrieves a single career profile by UUID.
   */
  async findOne(id: string): Promise<CareerView> {
    const career = await this.prisma.career.findUnique({
      where: { id },
      include: {
        careerSkills: {
          include: {
            skill: {
              select: { id: true, name: true, category: true },
            },
          },
          orderBy: { weight: 'desc' },
        },
      },
    });

    if (!career) {
      throw new NotFoundException(`Career with id "${id}" was not found.`);
    }

    return this.toCareerView(career);
  }

  /**
   * Creates a new career profile and optional initial skill requirements (ADMIN only).
   */
  async create(dto: CreateCareerDto): Promise<CareerView> {
    const normalizedTitle = dto.title.trim();
    const existing = await this.prisma.career.findUnique({
      where: { title: normalizedTitle },
    });
    if (existing) {
      throw new ConflictException(`Career "${normalizedTitle}" already exists.`);
    }

    if (dto.skills && dto.skills.length > 0) {
      await this.validateSkillReferences(dto.skills);
    }

    const created = await this.prisma.career.create({
      data: {
        title: normalizedTitle,
        description: dto.description.trim(),
        avgSalary: dto.avgSalary,
        careerSkills: dto.skills?.length
          ? {
              create: dto.skills.map((item) => ({
                skillId: item.skillId,
                requiredLevel: item.requiredLevel,
                weight: item.weight,
              })),
            }
          : undefined,
      },
      include: {
        careerSkills: {
          include: {
            skill: {
              select: { id: true, name: true, category: true },
            },
          },
          orderBy: { weight: 'desc' },
        },
      },
    });

    return this.toCareerView(created);
  }

  /**
   * Updates basic metadata of a career profile (ADMIN only).
   */
  async update(id: string, dto: UpdateCareerDto): Promise<CareerView> {
    const existing = await this.prisma.career.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException(`Career with id "${id}" was not found.`);
    }

    const normalizedTitle = dto.title?.trim();
    if (normalizedTitle && normalizedTitle !== existing.title) {
      const duplicate = await this.prisma.career.findUnique({
        where: { title: normalizedTitle },
      });
      if (duplicate) {
        throw new ConflictException(`Career "${normalizedTitle}" already exists.`);
      }
    }

    const updated = await this.prisma.career.update({
      where: { id },
      data: {
        title: normalizedTitle ?? undefined,
        description: dto.description?.trim() ?? undefined,
        avgSalary: dto.avgSalary ?? undefined,
      },
      include: {
        careerSkills: {
          include: {
            skill: {
              select: { id: true, name: true, category: true },
            },
          },
          orderBy: { weight: 'desc' },
        },
      },
    });

    return this.toCareerView(updated);
  }

  /**
   * Deletes a career profile by UUID (ADMIN only).
   */
  async remove(id: string): Promise<{ deleted: true; id: string }> {
    const existing = await this.prisma.career.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException(`Career with id "${id}" was not found.`);
    }

    await this.prisma.career.delete({ where: { id } });
    return { deleted: true, id };
  }

  /**
   * Atomically creates or updates skill requirements for a career (ADMIN only).
   */
  async upsertCareerSkills(careerId: string, dto: UpsertCareerSkillsDto): Promise<CareerView> {
    const career = await this.prisma.career.findUnique({ where: { id: careerId } });
    if (!career) {
      throw new NotFoundException(`Career with id "${careerId}" was not found.`);
    }

    await this.validateSkillReferences(dto.skills);

    await this.prisma.$transaction(
      dto.skills.map((item) =>
        this.prisma.careerSkill.upsert({
          where: {
            careerId_skillId: {
              careerId,
              skillId: item.skillId,
            },
          },
          update: {
            requiredLevel: item.requiredLevel,
            weight: item.weight,
          },
          create: {
            careerId,
            skillId: item.skillId,
            requiredLevel: item.requiredLevel,
            weight: item.weight,
          },
        }),
      ),
    );

    return this.findOne(careerId);
  }

  /**
   * Removes a single skill requirement from a career profile (ADMIN only).
   */
  async removeCareerSkill(
    careerId: string,
    skillId: string,
  ): Promise<{ deleted: true; careerId: string; skillId: string }> {
    const existing = await this.prisma.careerSkill.findUnique({
      where: {
        careerId_skillId: {
          careerId,
          skillId,
        },
      },
    });

    if (!existing) {
      throw new NotFoundException(
        `Career skill mapping for career "${careerId}" and skill "${skillId}" was not found.`,
      );
    }

    await this.prisma.careerSkill.delete({
      where: {
        careerId_skillId: {
          careerId,
          skillId,
        },
      },
    });

    return { deleted: true, careerId, skillId };
  }

  private async validateSkillReferences(skills: CareerSkillRequirementDto[]): Promise<void> {
    const seen = new Set<string>();
    const duplicates = new Set<string>();

    for (const item of skills) {
      if (seen.has(item.skillId)) {
        duplicates.add(item.skillId);
      }
      seen.add(item.skillId);
    }

    if (duplicates.size > 0) {
      throw new BadRequestException(
        `Duplicate skillId values are not allowed in the same request: ${Array.from(duplicates).join(', ')}.`,
      );
    }

    const requestedIds = Array.from(seen);
    const existingSkills = await this.prisma.skill.findMany({
      where: { id: { in: requestedIds } },
      select: { id: true },
    });

    const existingIdSet = new Set(existingSkills.map((skill) => skill.id));
    const missingIds = requestedIds.filter((id) => !existingIdSet.has(id));

    if (missingIds.length > 0) {
      throw new NotFoundException(
        `The following skillId values do not exist: ${missingIds.join(', ')}.`,
      );
    }
  }

  private toCareerView(career: {
    id: string;
    title: string;
    description: string;
    avgSalary: number;
    careerSkills: Array<{
      skillId: string;
      requiredLevel: number;
      weight: number;
      skill: { id: string; name: string; category: string };
    }>;
  }): CareerView {
    return {
      id: career.id,
      title: career.title,
      description: career.description,
      avgSalary: career.avgSalary,
      careerSkills: career.careerSkills.map((cs) => ({
        skillId: cs.skillId,
        skillName: cs.skill.name,
        category: cs.skill.category,
        requiredLevel: cs.requiredLevel,
        weight: cs.weight,
      })),
    };
  }
}
