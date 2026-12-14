import { useMutation } from '@tanstack/react-query';
import { useAuthContext } from '../context/AuthContext';
import { apiClient } from '../lib/axios';
import type { AuthResponse, LoginPayload, RegisterPayload } from '../types/api';

/**
 * Provides authentication state along with login and registration mutations.
 */
export function useAuth() {
  const auth = useAuthContext();

  const loginMutation = useMutation({
    mutationFn: async (payload: LoginPayload): Promise<AuthResponse> => {
      const { data } = await apiClient.post<AuthResponse>('/auth/login', payload);
      return data;
    },
    onSuccess: (data) => {
      auth.setSession(data);
    },
  });

  const registerMutation = useMutation({
    mutationFn: async (payload: RegisterPayload): Promise<AuthResponse> => {
      const { data } = await apiClient.post<AuthResponse>('/auth/register', payload);
      return data;
    },
    onSuccess: (data) => {
      auth.setSession(data);
    },
  });

  return {
    ...auth,
    loginMutation,
    registerMutation,
  };
}
