import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';

export interface UserProfile {
    id: string;
    fullName: string;
    email: string;
    phoneNumber: string;
    country: string;
    isVerified: boolean;
    kycStatus: string;
    deviceId: string;
}

export interface UpdateProfileRequest {
    fullName?: string;
    email?: string;
    phoneNumber?: string;
    country?: string;
}

// ── Fetch current user profile ────────────────────────────────────────────────
export function useProfile() {
    return useQuery<UserProfile>({
        queryKey: ['user-profile'],
        queryFn: async () => {
            const data = await api.get('/api/users/me');
            return data as unknown as UserProfile;
        },
        staleTime: 60000, // 1 minute
    });
}

// ── Update current user profile ───────────────────────────────────────────────
export function useUpdateProfile() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (updates: UpdateProfileRequest) => {
            const data = await api.patch('/api/users/me', updates);
            return data as unknown as UserProfile;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['user-profile'] });
        },
    });
}
