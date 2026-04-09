import { useState, useEffect } from 'react';

// Replaces the old static calculation logic in the component
export function useFeeQuote(amount: string, sourceCurrency: string, targetCurrency: string, countryCode: string, promoCode?: string) {
    const [quote, setQuote] = useState<any>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchQuote = async () => {
            if (!amount || parseFloat(amount) <= 0 || !sourceCurrency || !targetCurrency) {
                setQuote(null);
                return;
            }

            setIsLoading(true);
            setError(null);

            try {
                // Simulate debounce
                await new Promise(resolve => setTimeout(resolve, 500));

                const query = new URLSearchParams({
                    amount,
                    sourceCurrency,
                    targetCurrency,
                    countryCode: countryCode || 'DEFAULT'
                });
                if (promoCode) query.append('promoCode', promoCode);

                const response = await fetch(`http://localhost:8080/api/fees/calculate?${query}`, {
                    headers: { 'Content-Type': 'application/json' }
                });

                if (!response.ok) throw new Error('Failed to fetch fee breakdown');
                const data = await response.json();

                setQuote({
                    quoteId: `Q${Date.now()}`,
                    sourceCurrency: data.sourceCurrency,
                    targetCurrency: data.targetCurrency,
                    sourceAmount: data.sourceAmount,
                    targetAmount: data.targetAmount,
                    exchangeRate: data.midMarketRate,
                    appliedRate: data.appliedRate,
                    fees: {
                        transferFee: data.transferFee,
                        serviceFee: data.serviceFee,
                        taxAmount: data.taxAmount,
                        totalPayable: data.totalPayable,
                        promoDiscountAmount: data.promoDiscountAmount,
                        promoDiscountPercent: data.promoDiscountPercent,
                        promoCode: data.promoCode
                    },
                    expiresAt: Date.now() + 60000,
                });
            } catch (err: any) {
                setError(err.message);
                setQuote(null);
            } finally {
                setIsLoading(false);
            }
        };

        fetchQuote();
    }, [amount, sourceCurrency, targetCurrency, countryCode, promoCode]);

    return { quote, isLoading, error };
}
