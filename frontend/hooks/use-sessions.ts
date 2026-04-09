import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';

export interface SessionInfo {
    id: string;
    deviceId: string;
    ipAddress: string | null;
    loginTime: string;
    expiresAt: string;
    isCurrent: boolean;
    isActive: boolean;
}

// ── Fetch all active sessions ─────────────────────────────────────────────────
export function useSessions() {
    return useQuery<SessionInfo[]>({
        queryKey: ['sessions'],
        queryFn: async () => {
            const data = await api.get('/api/users/sessions');
            return data as unknown as SessionInfo[];
        },
        staleTime: 30000,
    });
}

// ── Revoke a specific session ─────────────────────────────────────────────────
export function useRevokeSession() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (sessionId: string) => {
            await api.delete(`/api/users/sessions/${sessionId}`);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['sessions'] });
        },
    });
}

// ── Revoke all other sessions ─────────────────────────────────────────────────
export function useRevokeOtherSessions() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async () => {
            const data = await api.delete('/api/users/sessions/others');
            return data as unknown as { count: number; message: string };
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['sessions'] });
        },
    });
}

// ── Change Password ───────────────────────────────────────────────────────────
export function useChangePassword() {
    return useMutation({
        mutationFn: async (payload: { currentPassword: string; newPassword: string }) => {
            await api.patch('/api/users/me/password', payload);
        },
    });
}
