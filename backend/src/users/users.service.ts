import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { SafeUser } from '../auth/auth.service';
import { PrismaService } from '../prisma/prisma.service';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { BulkUpdateUserSkillsDto } from './dto/update-user-skills.dto';

export interface UserSkillView {
  skillId: string;
  skillName: string;
  category: string;
  proficiency: number;
}

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Retrieves the authenticated user's profile without sensitive credential fields.
   */
  async getProfile(userId: string): Promise<SafeUser> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('User account was not found.');
    }

    const { passwordHash: _passwordHash, ...safeUser } = user;
    return safeUser;
  }

  /**
   * Updates editable academic and personal profile attributes for the authenticated user.
   */
  async updateProfile(userId: string, dto: UpdateProfileDto): Promise<SafeUser> {
    const existingUser = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!existingUser) {
      throw new NotFoundException('User account was not found.');
    }

    const normalizedStudentId = dto.studentId?.trim();
    if (normalizedStudentId && normalizedStudentId !== existingUser.studentId) {
      const duplicateStudent = await this.prisma.user.findUnique({
        where: { studentId: normalizedStudentId },
      });
      if (duplicateStudent && duplicateStudent.id !== userId) {
        throw new ConflictException('An account with this student ID already exists.');
      }
    }

    const updatedUser = await this.prisma.user.update({
      where: { id: userId },
      data: {
        fullName: dto.fullName !== undefined ? dto.fullName.trim() : undefined,
        studentId: dto.studentId !== undefined ? normalizedStudentId || null : undefined,
        year: dto.year !== undefined ? dto.year : undefined,
        gpa: dto.gpa !== undefined ? dto.gpa : undefined,
      },
    });

    const { passwordHash: _passwordHash, ...safeUser } = updatedUser;
    return safeUser;
  }

  /**
   * Retrieves the authenticated user's current skill proficiencies.
   */
  async getUserSkills(userId: string): Promise<UserSkillView[]> {
    const records = await this.prisma.userSkill.findMany({
      where: { userId },
      include: {
        skill: {
          select: {
            id: true,
            name: true,
            category: true,
          },
        },
      },
      orderBy: [{ skill: { category: 'asc' } }, { skill: { name: 'asc' } }],
    });

    return records.map((record) => ({
      skillId: record.skillId,
      skillName: record.skill.name,
      category: record.skill.category,
      proficiency: record.proficiency,
    }));
  }

  /**
   * Validates and performs an atomic bulk upsert of the user's skill proficiencies.
   */
  async bulkUpdateUserSkills(
    userId: string,
    dto: BulkUpdateUserSkillsDto,
  ): Promise<UserSkillView[]> {
    const seenSkillIds = new Set<string>();
    const duplicateSkillIds = new Set<string>();

    for (const item of dto.skills) {
      if (seenSkillIds.has(item.skillId)) {
        duplicateSkillIds.add(item.skillId);
      }
      seenSkillIds.add(item.skillId);
    }

    if (duplicateSkillIds.size > 0) {
      throw new BadRequestException(
        `Duplicate skillId values are not allowed in the same request: ${Array.from(duplicateSkillIds).join(', ')}.`,
      );
    }

    const requestedIds = Array.from(seenSkillIds);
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

    await this.prisma.$transaction(
      dto.skills.map((item) =>
        this.prisma.userSkill.upsert({
          where: {
            userId_skillId: {
              userId,
              skillId: item.skillId,
            },
          },
          update: {
            proficiency: item.proficiency,
          },
          create: {
            userId,
            skillId: item.skillId,
            proficiency: item.proficiency,
          },
        }),
      ),
    );

    return this.getUserSkills(userId);
  }
}
