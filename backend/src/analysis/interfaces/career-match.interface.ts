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
