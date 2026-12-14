import axios from 'axios';

export type Role = 'STUDENT' | 'ADMIN';

export interface User {
  id: string;
  email: string;
  fullName: string;
  studentId: string | null;
  year: number | null;
  gpa: number | null;
  role: Role;
  createdAt: string;
  updatedAt: string;
}

export interface AuthResponse {
  accessToken: string;
  user: User;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  email: string;
  password: string;
  fullName: string;
  studentId?: string;
  year?: number;
  gpa?: number;
}

export interface UpdateProfilePayload {
  fullName?: string;
  studentId?: string;
  year?: number;
  gpa?: number;
}

export interface Course {
  id: string;
  title: string;
  provider: string;
  url: string;
  targetLevel: number;
  skillId: string;
  skillName?: string;
}

export interface Skill {
  id: string;
  name: string;
  category: string;
  courses?: Course[];
}

export interface UserSkill {
  skillId: string;
  skillName: string;
  category: string;
  proficiency: number;
}

export interface BulkUpdateUserSkillsPayload {
  skills: Array<{
    skillId: string;
    proficiency: number;
  }>;
}

export interface CareerSkill {
  skillId: string;
  skillName: string;
  category: string;
  requiredLevel: number;
  weight: number;
}

export interface Career {
  id: string;
  title: string;
  description: string;
  avgSalary: number;
  careerSkills: CareerSkill[];
}

export interface CareerSkillRequirementInput {
  skillId: string;
  requiredLevel: number;
  weight: number;
}

export interface CreateCareerPayload {
  title: string;
  description: string;
  avgSalary: number;
  skills?: CareerSkillRequirementInput[];
}

export interface UpdateCareerPayload {
  title?: string;
  description?: string;
  avgSalary?: number;
}

export interface CreateSkillPayload {
  name: string;
  category: string;
}

export interface UpdateSkillPayload {
  name?: string;
  category?: string;
}

export interface CreateCoursePayload {
  title: string;
  provider: string;
  url: string;
  targetLevel: number;
  skillId: string;
}

export interface UpdateCoursePayload {
  title?: string;
  provider?: string;
  url?: string;
  targetLevel?: number;
  skillId?: string;
}

export interface RadarSkillPoint {
  skillId: string;
  skillName: string;
  category: string;
  userLevel: number;
  requiredLevel: number;
  matchRatio: number;
  weight: number;
  gap: number;
}

export interface SkillGapItem {
  skillId: string;
  skillName: string;
  category: string;
  userLevel: number;
  requiredLevel: number;
  gap: number;
  weight: number;
  priorityScore: number;
}

export interface RecommendedCourse {
  id: string;
  title: string;
  provider: string;
  url: string;
  targetLevel: number;
}

export interface LearningPathStep {
  priorityRank: number;
  skillId: string;
  skillName: string;
  category: string;
  currentLevel: number;
  targetLevel: number;
  gap: number;
  weight: number;
  priorityScore: number;
  recommendedCourses: RecommendedCourse[];
}

export interface CareerMatchItem {
  careerId: string;
  title: string;
  description: string;
  avgSalary: number;
  matchPercentage: number;
  radarData: RadarSkillPoint[];
  skillGaps: SkillGapItem[];
  learningPath: LearningPathStep[];
}

export interface CareerMatchResponse {
  userId: string;
  analyzedAt: string;
  totalUserSkills: number;
  careers: CareerMatchItem[];
}

/**
 * Extracts a human-readable error message from NestJS / Axios error payloads.
 */
export function getApiErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as
      | { message?: string | string[]; error?: string }
      | undefined;

    if (data?.message) {
      return Array.isArray(data.message) ? data.message.join(', ') : data.message;
    }
    if (data?.error) {
      return data.error;
    }
    if (error.message) {
      return error.message;
    }
  }

  if (error instanceof Error) {
    return error.message;
  }

  return 'เกิดข้อผิดพลาดที่ไม่คาดคิด กรุณาลองใหม่อีกครั้ง';
}
