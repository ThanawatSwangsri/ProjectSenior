jest.mock('@nestjs/jwt', () => ({
  JwtService: class {},
}));

import { ConflictException, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Role } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  let service: AuthService;
  let prismaMock: {
    user: {
      findUnique: jest.Mock;
      create: jest.Mock;
    };
  };
  let jwtServiceMock: {
    signAsync: jest.Mock;
  };

  const sampleUserId = '11111111-1111-4111-8111-111111111111';

  beforeEach(() => {
    prismaMock = {
      user: {
        findUnique: jest.fn(),
        create: jest.fn(),
      },
    };
    jwtServiceMock = {
      signAsync: jest.fn().mockResolvedValue('signed-jwt-token'),
    };

    service = new AuthService(
      prismaMock as unknown as PrismaService,
      jwtServiceMock as unknown as JwtService,
    );
  });

  it('registers a new student, hashes password, and excludes passwordHash from response', async () => {
    prismaMock.user.findUnique.mockResolvedValue(null);
    prismaMock.user.create.mockImplementation(async ({ data }) => ({
      id: sampleUserId,
      email: data.email,
      passwordHash: data.passwordHash,
      fullName: data.fullName,
      studentId: data.studentId,
      year: data.year,
      gpa: data.gpa,
      role: data.role,
      createdAt: new Date(),
      updatedAt: new Date(),
    }));

    const result = await service.register({
      email: 'Student@Example.com',
      password: 'Password123',
      fullName: 'Alice Tester',
      studentId: '65010099',
      year: 3,
      gpa: 3.75,
    });

    expect(result.accessToken).toBe('signed-jwt-token');
    expect(result.user.id).toBe(sampleUserId);
    expect(result.user.email).toBe('student@example.com');
    expect(result.user.role).toBe(Role.STUDENT);
    expect('passwordHash' in result.user).toBe(false);

    const createArgs = prismaMock.user.create.mock.calls[0][0];
    expect(createArgs.data.passwordHash).not.toBe('Password123');
    expect(await bcrypt.compare('Password123', createArgs.data.passwordHash)).toBe(true);
    expect(jwtServiceMock.signAsync).toHaveBeenCalledWith({
      sub: sampleUserId,
      email: 'student@example.com',
      role: Role.STUDENT,
    });
  });

  it('throws ConflictException when registering with an existing email', async () => {
    prismaMock.user.findUnique.mockResolvedValueOnce({
      id: sampleUserId,
      email: 'dup@example.com',
    });

    await expect(
      service.register({
        email: 'dup@example.com',
        password: 'Password123',
        fullName: 'Duplicate User',
      }),
    ).rejects.toThrow(ConflictException);
  });

  it('logs in successfully with valid credentials and returns accessToken', async () => {
    const passwordHash = await bcrypt.hash('ValidPass123', 10);
    prismaMock.user.findUnique.mockResolvedValue({
      id: sampleUserId,
      email: 'student@cs-career.edu',
      passwordHash,
      fullName: 'Somchai Jaidee',
      studentId: '65010001',
      year: 3,
      gpa: 3.45,
      role: Role.STUDENT,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    const result = await service.login({
      email: 'student@cs-career.edu',
      password: 'ValidPass123',
    });

    expect(result.accessToken).toBe('signed-jwt-token');
    expect(result.user.id).toBe(sampleUserId);
    expect('passwordHash' in result.user).toBe(false);
  });

  it('throws UnauthorizedException when password is invalid', async () => {
    const passwordHash = await bcrypt.hash('CorrectPassword', 10);
    prismaMock.user.findUnique.mockResolvedValue({
      id: sampleUserId,
      email: 'student@cs-career.edu',
      passwordHash,
      fullName: 'Somchai Jaidee',
      studentId: '65010001',
      year: 3,
      gpa: 3.45,
      role: Role.STUDENT,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    await expect(
      service.login({
        email: 'student@cs-career.edu',
        password: 'WrongPassword',
      }),
    ).rejects.toThrow(UnauthorizedException);
  });
});
