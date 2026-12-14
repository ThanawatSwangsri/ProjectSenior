import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuthContext } from '../context/AuthContext';
import { apiClient } from '../lib/axios';
import type {
  BulkUpdateUserSkillsPayload,
  Skill,
  UserSkill,
} from '../types/api';
import { CAREER_ANALYSIS_QUERY_KEY } from './useCareerAnalysis';

export const SKILLS_QUERY_KEY = ['skills'] as const;
export const USER_SKILLS_QUERY_KEY = ['user-skills'] as const;

/**
 * Fetches the full catalog of computer science skills.
 */
export function useSkills() {
  return useQuery({
    queryKey: SKILLS_QUERY_KEY,
    queryFn: async (): Promise<Skill[]> => {
      const { data } = await apiClient.get<Skill[]>('/skills');
      return data;
    },
  });
}

/**
 * Fetches the authenticated student's current skill ratings.
 */
export function useUserSkills() {
  const { isAuthenticated } = useAuthContext();

  return useQuery({
    queryKey: USER_SKILLS_QUERY_KEY,
    queryFn: async (): Promise<UserSkill[]> => {
      const { data } = await apiClient.get<UserSkill[]>('/users/skills');
      return data;
    },
    enabled: isAuthenticated,
  });
}

/**
 * Bulk-updates the student's skill proficiencies and invalidates ['career-analysis']
 * so the dashboard recalculates immediately.
 */
export function useUpdateUserSkills() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: BulkUpdateUserSkillsPayload): Promise<UserSkill[]> => {
      const { data } = await apiClient.put<UserSkill[]>('/users/skills', payload);
      return data;
    },
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: USER_SKILLS_QUERY_KEY }),
        queryClient.invalidateQueries({ queryKey: CAREER_ANALYSIS_QUERY_KEY }),
      ]);
    },
  });
}
