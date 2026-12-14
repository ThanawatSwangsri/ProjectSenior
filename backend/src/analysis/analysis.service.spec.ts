import { NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AnalysisService } from './analysis.service';

describe('AnalysisService (Chapter 3 Weighted Scoring Algorithm)', () => {
  let service: AnalysisService;
  let prismaMock: {
    user: { findUnique: jest.Mock };
    career: { findMany: jest.Mock };
  };

  const userId = '11111111-1111-4111-8111-111111111111';
  const reactId = '22222222-2222-4222-8222-222222222222';
  const nodeId = '33333333-3333-4333-8333-333333333333';
  const dockerId = '44444444-4444-4444-8444-444444444444';
  const careerFullStackId = '55555555-5555-4555-8555-555555555555';
  const careerDevOpsId = '66666666-6666-4666-8666-666666666666';

  const sampleCareers = [
    {
      id: careerFullStackId,
      title: 'Full-Stack Developer',
      description: 'End-to-end web engineer',
      avgSalary: 55000,
      careerSkills: [
        {
          skillId: reactId,
          requiredLevel: 4,
          weight: 3.0,
          skill: {
            id: reactId,
            name: 'React',
            category: 'Frontend',
            courses: [
              {
                id: 'c-react-3',
                title: 'React Basics',
                provider: 'Coursera',
                url: 'https://example.com/react-3',
                targetLevel: 3,
                skillId: reactId,
              },
              {
                id: 'c-react-4',
                title: 'React Production Apps',
                provider: 'Udemy',
                url: 'https://example.com/react-4',
                targetLevel: 4,
                skillId: reactId,
              },
              {
                id: 'c-react-5',
                title: 'React Advanced Patterns',
                provider: 'Frontend Masters',
                url: 'https://example.com/react-5',
                targetLevel: 5,
                skillId: reactId,
              },
            ],
          },
        },
        {
          skillId: nodeId,
          requiredLevel: 4,
          weight: 2.0,
          skill: {
            id: nodeId,
            name: 'Node.js',
            category: 'Backend',
            courses: [
              {
                id: 'c-node-3',
                title: 'Node.js & NestJS',
                provider: 'Udemy',
                url: 'https://example.com/node-3',
                targetLevel: 3,
                skillId: nodeId,
              },
              {
                id: 'c-node-5',
                title: 'Node.js Architecture',
                provider: 'Pluralsight',
                url: 'https://example.com/node-5',
                targetLevel: 5,
                skillId: nodeId,
              },
            ],
          },
        },
        {
          skillId: dockerId,
          requiredLevel: 2,
          weight: 1.0,
          skill: {
            id: dockerId,
            name: 'Docker',
            category: 'DevOps',
            courses: [
              {
                id: 'c-docker-1',
                title: 'Docker Intro',
                provider: 'YouTube',
                url: 'https://example.com/docker-1',
                targetLevel: 1,
                skillId: dockerId,
              },
              {
                id: 'c-docker-3',
                title: 'Docker Compose',
                provider: 'Docker',
                url: 'https://example.com/docker-3',
                targetLevel: 3,
                skillId: dockerId,
              },
            ],
          },
        },
      ],
    },
    {
      id: careerDevOpsId,
      title: 'DevOps Engineer',
      description: 'Infrastructure automation',
      avgSalary: 70000,
      careerSkills: [
        {
          skillId: dockerId,
          requiredLevel: 5,
          weight: 3.0,
          skill: {
            id: dockerId,
            name: 'Docker',
            category: 'DevOps',
            courses: [
              {
                id: 'c-docker-3',
                title: 'Docker Compose',
                provider: 'Docker',
                url: 'https://example.com/docker-3',
                targetLevel: 3,
                skillId: dockerId,
              },
              {
                id: 'c-docker-5',
                title: 'Docker Production Security',
                provider: 'KodeKloud',
                url: 'https://example.com/docker-5',
                targetLevel: 5,
                skillId: dockerId,
              },
            ],
          },
        },
      ],
    },
  ];

  beforeEach(() => {
    prismaMock = {
      user: { findUnique: jest.fn() },
      career: { findMany: jest.fn() },
    };

    service = new AnalysisService(prismaMock as unknown as PrismaService);
  });

  it('throws NotFoundException when user does not exist', async () => {
    prismaMock.user.findUnique.mockResolvedValue(null);

    await expect(service.analyzeCareerMatch(userId)).rejects.toThrow(NotFoundException);
  });

  it('returns 0% matchPercentage and prioritizes learningPath by gap * weight when user has no skills', async () => {
    prismaMock.user.findUnique.mockResolvedValue({ id: userId, userSkills: [] });
    prismaMock.career.findMany.mockResolvedValue([sampleCareers[0]]);

    const result = await service.analyzeCareerMatch(userId);
    const career = result.careers[0];

    expect(career.matchPercentage).toBe(0);
    expect(career.skillGaps).toHaveLength(3);
    expect(career.learningPath.map((step) => step.skillName)).toEqual([
      'React',   // gap 4 * weight 3.0 = 12.0
      'Node.js', // gap 4 * weight 2.0 = 8.0
      'Docker',  // gap 2 * weight 1.0 = 2.0
    ]);
    expect(career.learningPath[0].priorityRank).toBe(1);
    // Strictly filters courses with course.targetLevel >= requiredLevel, ordered by targetLevel ASC
    expect(career.learningPath[0].recommendedCourses.map((c) => c.id)).toEqual([
      'c-react-4',
      'c-react-5',
    ]);
    expect(career.learningPath[1].recommendedCourses.map((c) => c.id)).toEqual(['c-node-5']);
    expect(career.learningPath[2].recommendedCourses.map((c) => c.id)).toEqual(['c-docker-3']);
  });

  it('caps matchPercentage at 100 and keeps gap at 0 (never negative) when user exceeds all levels', async () => {
    prismaMock.user.findUnique.mockResolvedValue({
      id: userId,
      userSkills: [
        { skillId: reactId, proficiency: 5 },
        { skillId: nodeId, proficiency: 5 },
        { skillId: dockerId, proficiency: 5 },
      ],
    });
    prismaMock.career.findMany.mockResolvedValue([sampleCareers[0]]);

    const result = await service.analyzeCareerMatch(userId);
    const career = result.careers[0];

    expect(career.matchPercentage).toBe(100);
    expect(career.skillGaps).toEqual([]);
    expect(career.learningPath).toEqual([]);
    for (const point of career.radarData) {
      expect(point.matchRatio).toBeLessThanOrEqual(1.0);
      expect(point.gap).toBe(0);
    }
  });

  it('caps individual ratio at 1.0 (no over-qualification bias) and sorts careers descending by matchPercentage', async () => {
    // Full-Stack:
    //   React:  min(5 / 4, 1.0) = 1.0 * 3.0 = 3.00, gap = 0
    //   Node:   min(2 / 4, 1.0) = 0.5 * 2.0 = 1.00, gap = 2, priority = 4.0
    //   Docker: min(1 / 2, 1.0) = 0.5 * 1.0 = 0.50, gap = 1, priority = 1.0
    //   matchPercentage = Math.round((4.5 / 6.0) * 100) = 75
    // DevOps:
    //   Docker: min(1 / 5, 1.0) = 0.2 * 3.0 = 0.60, gap = 4, priority = 12.0
    //   matchPercentage = Math.round((0.6 / 3.0) * 100) = 20
    prismaMock.user.findUnique.mockResolvedValue({
      id: userId,
      userSkills: [
        { skillId: reactId, proficiency: 5 },
        { skillId: nodeId, proficiency: 2 },
        { skillId: dockerId, proficiency: 1 },
      ],
    });
    // Provide DevOps first to ensure AnalysisService sorts descending by matchPercentage
    prismaMock.career.findMany.mockResolvedValue([sampleCareers[1], sampleCareers[0]]);

    const result = await service.analyzeCareerMatch(userId);

    expect(result.careers.map((c) => c.title)).toEqual([
      'Full-Stack Developer',
      'DevOps Engineer',
    ]);
    expect(result.careers[0].matchPercentage).toBe(75);
    expect(result.careers[1].matchPercentage).toBe(20);
    expect(result.careers[0].learningPath.map((step) => step.skillName)).toEqual([
      'Node.js',
      'Docker',
    ]);
  });
});
