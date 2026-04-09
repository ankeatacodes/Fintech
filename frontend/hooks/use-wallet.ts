
import { api } from '@/lib/api';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

export interface WalletBalance {
    currency: string;
    amount: number;
    symbol: string;
    flag: string;
    accountNumber?: string;
}

// Map currency codes to symbols and flags
const CURRENCY_META: Record<string, { symbol: string; flag: string }> = {
    USD: { symbol: '$', flag: '🇺🇸' },
    EUR: { symbol: '€', flag: '🇪🇺' },
    GBP: { symbol: '£', flag: '🇬🇧' },
    NGN: { symbol: '₦', flag: '🇳🇬' },
    INR: { symbol: '₹', flag: '🇮🇳' },
    PHP: { symbol: '₱', flag: '🇵🇭' },
    CAD: { symbol: 'C$', flag: '🇨🇦' },
    AUD: { symbol: 'A$', flag: '🇦🇺' },
    JPY: { symbol: '¥', flag: '🇯🇵' },
    CNY: { symbol: '¥', flag: '🇨🇳' },
    // Add defaults/fallback
};

const getMeta = (currency: string) => {
    return CURRENCY_META[currency] || { symbol: currency, flag: '🌍' };
}

const fetchBalances = async (): Promise<WalletBalance[]> => {
    try {
        const response: any[] = await api.get('/api/wallet/balances');

        return response.map(w => {
            const meta = getMeta(w.currency);
            return {
                currency: w.currency,
                amount: w.balance,
                symbol: meta.symbol,
                flag: meta.flag,
                accountNumber: w.accountNumber
            };
        });
    } catch (error) {
        console.error("Failed to fetch wallet balances", error);
        return [];
    }
};

export function useWalletBalances() {
    return useQuery({
        queryKey: ['wallet-balances'],
        queryFn: fetchBalances,
        // reduce stale time to keep balance fresh
        staleTime: 5000,
        retry: false, // Don't retry if 404/500, we want to know so we can show init button
    });
}

// Deprecate or alias
export function useWalletBalance() {
    return useWalletBalances();
}

export function useCreateWallet() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async () => {
            return await api.post('/api/wallet/create');
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['wallet-balances'] });
        }
    });
}

export function useExchangeCurrency() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (data: { fromCurrency: string; toCurrency: string; amount: number }) => {
            // Uses the Wise Sandbox live rate exchange endpoint
            return await api.post('/api/wallet/wise/exchange', data);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['wallet-balances'] });
        }
    });
}

/** Add money via Wise Sandbox simulation */
export function useWiseAddMoney() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (data: { amount: number; currency: string; reference?: string }) => {
            return await api.post('/api/wallet/wise/add-money', data);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['wallet-balances'] });
        }
    });
}

