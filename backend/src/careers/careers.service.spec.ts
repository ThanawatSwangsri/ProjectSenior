import { BadRequestException, NotFoundException } from '@nestjs/common';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { PrismaService } from '../prisma/prisma.service';
import { CareersService } from './careers.service';
import { CreateCareerDto } from './dto/create-career.dto';

describe('CareersService & CreateCareerDto', () => {
  let service: CareersService;
  let prismaMock: {
    career: {
      findUnique: jest.Mock;
      findMany: jest.Mock;
      create: jest.Mock;
    };
    skill: { findMany: jest.Mock };
    careerSkill: { upsert: jest.Mock; findUnique: jest.Mock; delete: jest.Mock };
    $transaction: jest.Mock;
  };

  const careerId = '55555555-5555-4555-8555-555555555555';
  const skillId = '22222222-2222-4222-8222-222222222222';
  const missingSkillId = '99999999-9999-4999-8999-999999999999';

  beforeEach(() => {
    prismaMock = {
      career: {
        findUnique: jest.fn(),
        findMany: jest.fn(),
        create: jest.fn(),
      },
      skill: {
        findMany: jest.fn(),
      },
      careerSkill: {
        upsert: jest.fn((args) => args),
        findUnique: jest.fn(),
        delete: jest.fn(),
      },
      $transaction: jest.fn().mockResolvedValue([]),
    };

    service = new CareersService(prismaMock as unknown as PrismaService);
  });

  it('creates a career with weighted skill requirements when references are valid', async () => {
    prismaMock.career.findUnique.mockResolvedValue(null);
    prismaMock.skill.findMany.mockResolvedValue([{ id: skillId }]);
    prismaMock.career.create.mockResolvedValue({
      id: careerId,
      title: 'Cloud Architect',
      description: 'Designs resilient cloud architectures.',
      avgSalary: 85000,
      careerSkills: [
        {
          skillId,
          requiredLevel: 5,
          weight: 3.0,
          skill: { id: skillId, name: 'Docker', category: 'DevOps' },
        },
      ],
    });

    const created = await service.create({
      title: 'Cloud Architect',
      description: 'Designs resilient cloud architectures.',
      avgSalary: 85000,
      skills: [{ skillId, requiredLevel: 5, weight: 3.0 }],
    });

    expect(created.id).toBe(careerId);
    expect(created.careerSkills[0].requiredLevel).toBe(5);
  });

  it('rejects duplicate skillIds in upsertCareerSkills', async () => {
    prismaMock.career.findUnique.mockResolvedValue({ id: careerId });

    await expect(
      service.upsertCareerSkills(careerId, {
        skills: [
          { skillId, requiredLevel: 3, weight: 2.0 },
          { skillId, requiredLevel: 4, weight: 3.0 },
        ],
      }),
    ).rejects.toThrow(BadRequestException);
  });

  it('throws NotFoundException when referenced skillId does not exist', async () => {
    prismaMock.career.findUnique.mockResolvedValue({ id: careerId });
    prismaMock.skill.findMany.mockResolvedValue([]);

    await expect(
      service.upsertCareerSkills(careerId, {
        skills: [{ skillId: missingSkillId, requiredLevel: 4, weight: 2.0 }],
      }),
    ).rejects.toThrow(NotFoundException);
  });

  it('validates requiredLevel strictly as integer between 1 and 5', async () => {
    const valid = plainToInstance(CreateCareerDto, {
      title: 'AI Engineer',
      description: 'Builds ML systems.',
      avgSalary: 75000,
      skills: [{ skillId, requiredLevel: 4, weight: 2.5 }],
    });
    expect(await validate(valid)).toHaveLength(0);

    const invalidLevel = plainToInstance(CreateCareerDto, {
      title: 'AI Engineer',
      description: 'Builds ML systems.',
      avgSalary: 75000,
      skills: [{ skillId, requiredLevel: 6, weight: 2.5 }],
    });
    expect((await validate(invalidLevel)).length).toBeGreaterThan(0);
  });
});
