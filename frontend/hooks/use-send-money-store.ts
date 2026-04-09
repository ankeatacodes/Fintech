
import { create } from 'zustand'
import { Country } from '@/components/ui/country-selector'

interface Quote {
    quoteId: string
    sourceCurrency: string
    targetCurrency: string
    sourceAmount: number
    targetAmount: number
    exchangeRate: number
    fees: {
        transferFee: number
        serviceFee: number
        taxAmount: number
        totalPayable: number
        promoDiscountAmount?: number
        promoDiscountPercent?: number
        promoCode?: string
    }
    expiresAt: number
}

interface Recipient {
    id: string  // UUID string from backend
    name: string
    country: string
    accountNumber: string
    bank: string
}

// Backend response stored after successful transfer
export interface TransactionResult {
    transactionId: string        // TXN-XXXXXXXX
    status: string
    gatewayReference: string
    sourceCurrency: string
    sourceAmount: number
    targetCurrency: string
    targetAmount: number
    appliedRate: number
    transferFee: number
    serviceFee: number
    taxAmount: number
    totalPayable: number
    recipientName: string
    recipientBank: string
    dailyLimitUsed: number
    dailyLimit: number
    timestamp: string
    message: string
}

interface SendMoneyState {
    amount: string
    sourceCountry: Country | null
    targetCountry: Country | null
    quote: Quote | null
    recipient: Recipient | null
    transactionResult: TransactionResult | null
    deliveryMethod: 'bank' | 'cash' | 'wallet'

    setAmount: (amount: string) => void
    setSourceCountry: (country: Country) => void
    setTargetCountry: (country: Country) => void
    setQuote: (quote: Quote | null) => void
    setRecipient: (recipient: Recipient | null) => void
    setTransactionResult: (result: TransactionResult | null) => void
    setDeliveryMethod: (method: 'bank' | 'cash' | 'wallet') => void
    reset: () => void
}

export const useSendMoneyStore = create<SendMoneyState>((set) => ({
    amount: '',
    sourceCountry: null,
    targetCountry: null,
    quote: null,
    recipient: null,
    transactionResult: null,
    deliveryMethod: 'bank',

    setAmount: (amount) => set({ amount }),
    setSourceCountry: (sourceCountry) => set({ sourceCountry }),
    setTargetCountry: (targetCountry) => set({ targetCountry }),
    setQuote: (quote) => set({ quote }),
    setRecipient: (recipient) => set({ recipient }),
    setTransactionResult: (transactionResult) => set({ transactionResult }),
    setDeliveryMethod: (deliveryMethod) => set({ deliveryMethod }),
    reset: () => set({
        amount: '',
        quote: null,
        recipient: null,
        transactionResult: null,
        deliveryMethod: 'bank',
        // Keep countries as user preference
    }),
}))
