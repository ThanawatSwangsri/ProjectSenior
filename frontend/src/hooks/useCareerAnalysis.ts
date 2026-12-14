import { useQuery } from '@tanstack/react-query';
import { useAuthContext } from '../context/AuthContext';
import { apiClient } from '../lib/axios';
import type { CareerMatchResponse } from '../types/api';

export const CAREER_ANALYSIS_QUERY_KEY = ['career-analysis'] as const;

/**
 * Fetches the weighted career matching scores, skill gaps, and prioritized learning paths.
 */
export function useCareerAnalysis() {
  const { isAuthenticated } = useAuthContext();

  return useQuery({
    queryKey: CAREER_ANALYSIS_QUERY_KEY,
    queryFn: async (): Promise<CareerMatchResponse> => {
      const { data } = await apiClient.get<CareerMatchResponse>('/analysis/career-match');
      return data;
    },
    enabled: isAuthenticated,
  });
}
