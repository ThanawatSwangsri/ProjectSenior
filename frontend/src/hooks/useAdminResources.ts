import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '../lib/axios';
import type {
  Career,
  CareerSkillRequirementInput,
  Course,
  CreateCareerPayload,
  CreateCoursePayload,
  CreateSkillPayload,
  Skill,
  UpdateCareerPayload,
  UpdateCoursePayload,
  UpdateSkillPayload,
} from '../types/api';
import { CAREER_ANALYSIS_QUERY_KEY } from './useCareerAnalysis';
import { SKILLS_QUERY_KEY, USER_SKILLS_QUERY_KEY } from './useSkills';

export const CAREERS_QUERY_KEY = ['careers'] as const;
export const COURSES_QUERY_KEY = ['courses'] as const;

export function useCareers() {
  return useQuery({
    queryKey: CAREERS_QUERY_KEY,
    queryFn: async (): Promise<Career[]> => {
      const { data } = await apiClient.get<Career[]>('/careers');
      return data;
    },
  });
}

export function useCourses() {
  return useQuery({
    queryKey: COURSES_QUERY_KEY,
    queryFn: async (): Promise<Course[]> => {
      const { data } = await apiClient.get<Course[]>('/courses');
      return data;
    },
  });
}

export function useCreateSkill() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: CreateSkillPayload): Promise<Skill> => {
      const { data } = await apiClient.post<Skill>('/skills', payload);
      return data;
    },
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: SKILLS_QUERY_KEY }),
        queryClient.invalidateQueries({ queryKey: CAREER_ANALYSIS_QUERY_KEY }),
      ]);
    },
  });
}

export function useUpdateSkill() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      id,
      payload,
    }: {
      id: string;
      payload: UpdateSkillPayload;
    }): Promise<Skill> => {
      const { data } = await apiClient.patch<Skill>(`/skills/${id}`, payload);
      return data;
    },
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: SKILLS_QUERY_KEY }),
        queryClient.invalidateQueries({ queryKey: CAREERS_QUERY_KEY }),
        queryClient.invalidateQueries({ queryKey: COURSES_QUERY_KEY }),
        queryClient.invalidateQueries({ queryKey: USER_SKILLS_QUERY_KEY }),
        queryClient.invalidateQueries({ queryKey: CAREER_ANALYSIS_QUERY_KEY }),
      ]);
    },
  });
}

export function useDeleteSkill() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string): Promise<void> => {
      await apiClient.delete(`/skills/${id}`);
    },
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: SKILLS_QUERY_KEY }),
        queryClient.invalidateQueries({ queryKey: CAREERS_QUERY_KEY }),
        queryClient.invalidateQueries({ queryKey: COURSES_QUERY_KEY }),
        queryClient.invalidateQueries({ queryKey: USER_SKILLS_QUERY_KEY }),
        queryClient.invalidateQueries({ queryKey: CAREER_ANALYSIS_QUERY_KEY }),
      ]);
    },
  });
}

export function useCreateCareer() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: CreateCareerPayload): Promise<Career> => {
      const { data } = await apiClient.post<Career>('/careers', payload);
      return data;
    },
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: CAREERS_QUERY_KEY }),
        queryClient.invalidateQueries({ queryKey: CAREER_ANALYSIS_QUERY_KEY }),
      ]);
    },
  });
}

export function useUpdateCareer() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      id,
      payload,
    }: {
      id: string;
      payload: UpdateCareerPayload;
    }): Promise<Career> => {
      const { data } = await apiClient.patch<Career>(`/careers/${id}`, payload);
      return data;
    },
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: CAREERS_QUERY_KEY }),
        queryClient.invalidateQueries({ queryKey: CAREER_ANALYSIS_QUERY_KEY }),
      ]);
    },
  });
}

export function useDeleteCareer() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string): Promise<void> => {
      await apiClient.delete(`/careers/${id}`);
    },
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: CAREERS_QUERY_KEY }),
        queryClient.invalidateQueries({ queryKey: CAREER_ANALYSIS_QUERY_KEY }),
      ]);
    },
  });
}

export function useUpsertCareerSkills() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      careerId,
      skills,
    }: {
      careerId: string;
      skills: CareerSkillRequirementInput[];
    }): Promise<Career> => {
      const { data } = await apiClient.put<Career>(`/careers/${careerId}/skills`, {
        skills,
      });
      return data;
    },
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: CAREERS_QUERY_KEY }),
        queryClient.invalidateQueries({ queryKey: CAREER_ANALYSIS_QUERY_KEY }),
      ]);
    },
  });
}

export function useRemoveCareerSkill() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      careerId,
      skillId,
    }: {
      careerId: string;
      skillId: string;
    }): Promise<void> => {
      await apiClient.delete(`/careers/${careerId}/skills/${skillId}`);
    },
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: CAREERS_QUERY_KEY }),
        queryClient.invalidateQueries({ queryKey: CAREER_ANALYSIS_QUERY_KEY }),
      ]);
    },
  });
}

export function useCreateCourse() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: CreateCoursePayload): Promise<Course> => {
      const { data } = await apiClient.post<Course>('/courses', payload);
      return data;
    },
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: COURSES_QUERY_KEY }),
        queryClient.invalidateQueries({ queryKey: SKILLS_QUERY_KEY }),
        queryClient.invalidateQueries({ queryKey: CAREER_ANALYSIS_QUERY_KEY }),
      ]);
    },
  });
}

export function useUpdateCourse() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      id,
      payload,
    }: {
      id: string;
      payload: UpdateCoursePayload;
    }): Promise<Course> => {
      const { data } = await apiClient.patch<Course>(`/courses/${id}`, payload);
      return data;
    },
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: COURSES_QUERY_KEY }),
        queryClient.invalidateQueries({ queryKey: SKILLS_QUERY_KEY }),
        queryClient.invalidateQueries({ queryKey: CAREER_ANALYSIS_QUERY_KEY }),
      ]);
    },
  });
}

export function useDeleteCourse() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string): Promise<void> => {
      await apiClient.delete(`/courses/${id}`);
    },
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: COURSES_QUERY_KEY }),
        queryClient.invalidateQueries({ queryKey: SKILLS_QUERY_KEY }),
        queryClient.invalidateQueries({ queryKey: CAREER_ANALYSIS_QUERY_KEY }),
      ]);
    },
  });
}
