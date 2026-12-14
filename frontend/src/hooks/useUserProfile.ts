import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuthContext } from '../context/AuthContext';
import { apiClient } from '../lib/axios';
import type { UpdateProfilePayload, User } from '../types/api';

export const USER_PROFILE_QUERY_KEY = ['user-profile'] as const;

/**
 * Fetches the authenticated student's profile details.
 */
export function useUserProfile() {
  const { isAuthenticated } = useAuthContext();

  return useQuery({
    queryKey: USER_PROFILE_QUERY_KEY,
    queryFn: async (): Promise<User> => {
      const { data } = await apiClient.get<User>('/users/profile');
      return data;
    },
    enabled: isAuthenticated,
  });
}

/**
 * Updates the authenticated user's profile and synchronizes AuthContext and query cache.
 */
export function useUpdateUserProfile() {
  const queryClient = useQueryClient();
  const { updateUser } = useAuthContext();

  return useMutation({
    mutationFn: async (payload: UpdateProfilePayload): Promise<User> => {
      const { data } = await apiClient.patch<User>('/users/profile', payload);
      return data;
    },
    onSuccess: (updatedUser) => {
      updateUser(updatedUser);
      queryClient.setQueryData(USER_PROFILE_QUERY_KEY, updatedUser);
      void queryClient.invalidateQueries({ queryKey: USER_PROFILE_QUERY_KEY });
    },
  });
}
