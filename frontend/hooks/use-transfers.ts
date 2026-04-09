import { api } from '@/lib/api';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

// ── Transfer execution request (4.4) ──────────────────────────────────────────
export interface TransferRequest {
    recipientId: string;   // UUID from the backend Recipient entity
    amount: number;
    sourceCurrency?: string;
    targetCurrency?: string;
    description?: string;
    promoCode?: string;
}

// ── Transfer history item (from GET /api/transfers/history) ───────────────────
export interface TransferHistoryItem {
    transactionId: string;
    status: string;
    gatewayReference: string;
    description: string;
    senderName: string;
    sourceCurrency: string;
    sourceAmount: number;
    recipientName: string;
    recipientBank: string;
    recipientAccountMasked: string;
    recipientCountry: string;
    targetCurrency: string;
    targetAmount: number;
    midMarketRate: number;
    appliedRate: number;
    markupRate: number;
    transferFee: number;
    serviceFee: number;
    taxAmount: number;
    totalPayable: number;
    createdAt: string;
    settledAt: string;
}

// ── Send Money Mutation — powered by Wise Sandbox ────────────────────────────
export function useSendMoney() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (data: TransferRequest) => {
            // Calls WiseSendMoneyController: POST /api/wallet/send
            const response = await api.post('/api/wallet/send', {
                recipientId: data.recipientId,
                amount: data.amount,
                sourceCurrency: data.sourceCurrency,
                targetCurrency: data.targetCurrency,
                description: data.description || '',
                ...(data.promoCode && { promoCode: data.promoCode }),
            });
            return response as any;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['wallet-balances'] });
            queryClient.invalidateQueries({ queryKey: ['transfer-history'] });
            queryClient.invalidateQueries({ queryKey: ['transactions'] });
        },
    });
}

// ── Transfer History Query ────────────────────────────────────────────────────
export function useTransferHistory() {
    return useQuery<TransferHistoryItem[]>({
        queryKey: ['transfer-history'],
        queryFn: async () => {
            const response = await api.get('/api/transfers/history');
            return (response as unknown as TransferHistoryItem[]) || [];
        },
        staleTime: 30000,
    });
}

// ── Single Transfer Detail Query ──────────────────────────────────────────────
export function useTransferDetail(transactionId: string | null) {
    return useQuery<TransferHistoryItem>({
        queryKey: ['transfer-detail', transactionId],
        queryFn: async () => {
            const response = await api.get(`/api/transfers/${transactionId}`);
            return response as unknown as TransferHistoryItem;
        },
        enabled: !!transactionId,
        staleTime: 60000,
    });
}
