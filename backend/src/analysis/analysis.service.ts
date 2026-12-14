import { Injectable, NotFoundException } from '@nestjs/common';
import { Course } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import {
  CareerMatchItem,
  CareerMatchResponse,
  LearningPathStep,
  RadarSkillPoint,
  RecommendedCourse,
  SkillGapItem,
} from './interfaces/career-match.interface';

@Injectable()
export class AnalysisService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Evaluates the user's skills against all career profiles using the Chapter 3
   * rule-based weighted scoring algorithm:
   * - Skill match ratio: s_i = Math.min(userLevel / requiredLevel, 1.0)
   * - Career match percentage: Math.round((sum(s_i * weight_i) / sum(weight_i)) * 100)
   * - Skill gap: Math.max(0, requiredLevel - userLevel)
   * - Learning path: gaps > 0 sorted descending by priorityScore = gap * weight,
   *   paired with courses where course.targetLevel >= requiredLevel.
   */
  async analyzeCareerMatch(userId: string): Promise<CareerMatchResponse> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        userSkills: true,
      },
    });

    if (!user) {
      throw new NotFoundException('User account not found for career analysis.');
    }

    const userSkillMap = new Map<string, number>(
      user.userSkills.map((userSkill) => [userSkill.skillId, userSkill.proficiency]),
    );

    const careers = await this.prisma.career.findMany({
      include: {
        careerSkills: {
          include: {
            skill: {
              include: {
                courses: true,
              },
            },
          },
        },
      },
    });

    const analyzedCareers: CareerMatchItem[] = careers.map((career) => {
      const totalWeight = career.careerSkills.reduce(
        (sum, careerSkill) => sum + careerSkill.weight,
        0,
      );

      let weightedSum = 0;
      const radarData: RadarSkillPoint[] = [];
      const rawGaps: Array<SkillGapItem & { courses: Course[] }> = [];

      for (const careerSkill of career.careerSkills) {
        const userLevel = userSkillMap.get(careerSkill.skillId) ?? 0;
        const requiredLevel = careerSkill.requiredLevel;

        // Cap individual skill match ratio at 1.0 to eliminate over-qualification bias
        const matchRatio =
          requiredLevel > 0 ? Math.min(userLevel / requiredLevel, 1.0) : 1.0;
        weightedSum += matchRatio * careerSkill.weight;

        const gap = Math.max(0, requiredLevel - userLevel);
        const priorityScore = Number((gap * careerSkill.weight).toFixed(4));

        radarData.push({
          skillId: careerSkill.skillId,
          skillName: careerSkill.skill.name,
          category: careerSkill.skill.category,
          userLevel,
          requiredLevel,
          matchRatio: Number(matchRatio.toFixed(4)),
          weight: careerSkill.weight,
          gap,
        });

        if (gap > 0) {
          rawGaps.push({
            skillId: careerSkill.skillId,
            skillName: careerSkill.skill.name,
            category: careerSkill.skill.category,
            userLevel,
            requiredLevel,
            gap,
            weight: careerSkill.weight,
            priorityScore,
            courses: careerSkill.skill.courses,
          });
        }
      }

      const matchPercentage =
        totalWeight > 0
          ? Math.min(100, Math.round((weightedSum / totalWeight) * 100))
          : 0;

      // Sort gaps descending by priorityScore (gap * weight), then weight, then gap
      rawGaps.sort((a, b) => {
        if (b.priorityScore !== a.priorityScore) {
          return b.priorityScore - a.priorityScore;
        }
        if (b.weight !== a.weight) {
          return b.weight - a.weight;
        }
        return b.gap - a.gap;
      });

      const skillGaps: SkillGapItem[] = rawGaps.map(
        ({ courses: _courses, ...gapItem }) => gapItem,
      );

      const learningPath: LearningPathStep[] = rawGaps.map((gapItem, index) => ({
        priorityRank: index + 1,
        skillId: gapItem.skillId,
        skillName: gapItem.skillName,
        category: gapItem.category,
        currentLevel: gapItem.userLevel,
        targetLevel: gapItem.requiredLevel,
        gap: gapItem.gap,
        weight: gapItem.weight,
        priorityScore: gapItem.priorityScore,
        recommendedCourses: this.selectRecommendedCourses(
          gapItem.courses,
          gapItem.requiredLevel,
        ),
      }));

      return {
        careerId: career.id,
        title: career.title,
        description: career.description,
        avgSalary: career.avgSalary,
        matchPercentage,
        radarData,
        skillGaps,
        learningPath,
      };
    });

    analyzedCareers.sort((a, b) => {
      if (b.matchPercentage !== a.matchPercentage) {
        return b.matchPercentage - a.matchPercentage;
      }
      return a.title.localeCompare(b.title);
    });

    return {
      userId,
      analyzedAt: new Date().toISOString(),
      totalUserSkills: user.userSkills.length,
      careers: analyzedCareers,
    };
  }

  /**
   * Filters courses satisfying course.targetLevel >= requiredLevel, ordered from closest targetLevel upwards.
   */
  private selectRecommendedCourses(
    courses: Course[],
    requiredLevel: number,
  ): RecommendedCourse[] {
    return courses
      .filter((course) => course.targetLevel >= requiredLevel)
      .sort((a, b) => a.targetLevel - b.targetLevel)
      .map((course) => ({
        id: course.id,
        title: course.title,
        provider: course.provider,
        url: course.url,
        targetLevel: course.targetLevel,
      }));
  }
}
