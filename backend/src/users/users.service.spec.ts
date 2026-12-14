import { BadRequestException, NotFoundException } from '@nestjs/common';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { PrismaService } from '../prisma/prisma.service';
import { BulkUpdateUserSkillsDto } from './dto/update-user-skills.dto';
import { UsersService } from './users.service';

describe('UsersService & BulkUpdateUserSkillsDto', () => {
  let service: UsersService;
  let prismaMock: {
    user: { findUnique: jest.Mock; update: jest.Mock };
    skill: { findMany: jest.Mock };
    userSkill: { findMany: jest.Mock; upsert: jest.Mock };
    $transaction: jest.Mock;
  };

  const userId = '11111111-1111-4111-8111-111111111111';
  const reactId = '22222222-2222-4222-8222-222222222222';
  const sqlId = '33333333-3333-4333-8333-333333333333';
  const missingId = '99999999-9999-4999-8999-999999999999';

  beforeEach(() => {
    prismaMock = {
      user: {
        findUnique: jest.fn(),
        update: jest.fn(),
      },
      skill: {
        findMany: jest.fn(),
      },
      userSkill: {
        findMany: jest.fn(),
        upsert: jest.fn((args) => args),
      },
      $transaction: jest.fn().mockResolvedValue([]),
    };

    service = new UsersService(prismaMock as unknown as PrismaService);
  });

  it('performs bulk upsert inside a transaction and returns updated skills', async () => {
    prismaMock.skill.findMany.mockResolvedValue([{ id: reactId }, { id: sqlId }]);
    prismaMock.userSkill.findMany.mockResolvedValue([
      {
        skillId: reactId,
        proficiency: 4,
        skill: { id: reactId, name: 'React', category: 'Frontend' },
      },
      {
        skillId: sqlId,
        proficiency: 3,
        skill: { id: sqlId, name: 'SQL', category: 'Database' },
      },
    ]);

    const result = await service.bulkUpdateUserSkills(userId, {
      skills: [
        { skillId: reactId, proficiency: 4 },
        { skillId: sqlId, proficiency: 3 },
      ],
    });

    expect(prismaMock.$transaction).toHaveBeenCalledTimes(1);
    expect(prismaMock.userSkill.upsert).toHaveBeenCalledTimes(2);
    expect(result).toEqual([
      { skillId: reactId, skillName: 'React', category: 'Frontend', proficiency: 4 },
      { skillId: sqlId, skillName: 'SQL', category: 'Database', proficiency: 3 },
    ]);
  });

  it('rejects duplicate skillId entries in a single bulk update payload', async () => {
    await expect(
      service.bulkUpdateUserSkills(userId, {
        skills: [
          { skillId: reactId, proficiency: 3 },
          { skillId: reactId, proficiency: 5 },
        ],
      }),
    ).rejects.toThrow(BadRequestException);
  });

  it('throws NotFoundException when any skillId does not exist', async () => {
    prismaMock.skill.findMany.mockResolvedValue([{ id: reactId }]);

    await expect(
      service.bulkUpdateUserSkills(userId, {
        skills: [
          { skillId: reactId, proficiency: 4 },
          { skillId: missingId, proficiency: 2 },
        ],
      }),
    ).rejects.toThrow(NotFoundException);
  });

  it('validates UUID skillId and integer proficiency strictly between 1 and 5', async () => {
    const validDto = plainToInstance(BulkUpdateUserSkillsDto, {
      skills: [
        { skillId: reactId, proficiency: 1 },
        { skillId: sqlId, proficiency: 5 },
      ],
    });
    expect(await validate(validDto)).toHaveLength(0);

    for (const invalidProficiency of [0, 6, 3.5]) {
      const invalidDto = plainToInstance(BulkUpdateUserSkillsDto, {
        skills: [{ skillId: reactId, proficiency: invalidProficiency }],
      });
      const errors = await validate(invalidDto);
      expect(errors.length).toBeGreaterThan(0);
    }

    const nonUuidDto = plainToInstance(BulkUpdateUserSkillsDto, {
      skills: [{ skillId: 'not-a-uuid', proficiency: 3 }],
    });
    expect((await validate(nonUuidDto)).length).toBeGreaterThan(0);
  });
});
