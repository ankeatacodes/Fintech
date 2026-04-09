'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { ArrowLeft, User, Shield, Receipt, AlertCircle, TrendingDown, Zap } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { useSendMoneyStore } from '@/hooks/use-send-money-store'
import { useSendMoney } from '@/hooks/use-transfers'
import { useToast } from '@/components/ui/use-toast'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'

export default function ConfirmTransferPage() {
    const router = useRouter()
    const { quote, recipient, setTransactionResult } = useSendMoneyStore()
    const { mutate: sendMoney, isPending } = useSendMoney()
    const { toast } = useToast()
    const [confirmChecked, setConfirmChecked] = useState(false)

    // Redirect if no recipient/quote (user jumped here directly)
    useEffect(() => {
        if (!recipient) {
            router.push('/send-money/recipient')
        } else if (!quote) {
            router.push('/send-money')
        }
    }, [recipient, quote, router])

    const handleConfirm = () => {
        if (!recipient || !quote) return

        sendMoney({
            recipientId: recipient.id,
            amount: quote.sourceAmount,
            sourceCurrency: quote.sourceCurrency,
            targetCurrency: quote.targetCurrency,
            description: `Transfer to ${recipient.name}`,
            promoCode: quote.fees.promoCode,
        }, {
            onSuccess: (data: any) => {
                // Save real backend response (TXN-XXXXXXXX)
                setTransactionResult({
                    transactionId: data?.transactionId || '',
                    status: data?.status || 'COMPLETED',
                    gatewayReference: data?.gatewayReference || '',
                    sourceCurrency: data?.sourceCurrency || quote.sourceCurrency,
                    sourceAmount: data?.sourceAmount || quote.sourceAmount,
                    targetCurrency: data?.targetCurrency || quote.targetCurrency,
                    targetAmount: data?.targetAmount || quote.targetAmount,
                    appliedRate: data?.appliedRate || quote.exchangeRate,
                    transferFee: data?.transferFee || quote.fees.transferFee,
                    serviceFee: data?.serviceFee || quote.fees.serviceFee,
                    taxAmount: data?.taxAmount || 0,
                    totalPayable: data?.totalPayable || quote.sourceAmount,
                    recipientName: data?.recipientName || recipient.name,
                    recipientBank: data?.recipientBank || recipient.bank,
                    dailyLimitUsed: data?.dailyLimitUsed || 0,
                    dailyLimit: data?.dailyLimit || 500000,
                    timestamp: data?.timestamp || new Date().toISOString(),
                    message: data?.message || 'Transfer completed successfully!',
                })
                router.push('/send-money/success')
            },
            onError: (error: any) => {
                console.log("FULL ERROR:", error);
                const msg = error.message || 'Something went wrong. Please try again.'
                toast({
                    title: 'Transfer Failed',
                    description: msg,
                    variant: 'destructive',
                })
            }
        })
    }

    if (!recipient || !quote) return null

    const totalFees = (quote.fees.transferFee || 0) + (quote.fees.serviceFee || 0) + (quote.fees.taxAmount || 0)
    const totalPayable = quote.fees.totalPayable || (quote.sourceAmount + totalFees)

    return (
        <div className="min-h-screen bg-gradient-to-br from-red-50 via-white to-rose-50 dark:from-gray-950 dark:via-gray-900 dark:to-red-950">
            {/* Animated Background */}
            <div className="pointer-events-none fixed inset-0 overflow-hidden">
                <motion.div
                    className="absolute -top-40 -right-40 h-96 w-96 rounded-full bg-gradient-to-br from-red-400/10 to-orange-400/10 blur-3xl"
                    animate={{ scale: [1, 1.2, 1], rotate: [0, 90, 0] }}
                    transition={{ duration: 20, repeat: Infinity }}
                />
            </div>

            {/* Header */}
            <motion.header
                className="relative border-b border-gray-200/50 bg-white/80 shadow-sm backdrop-blur-xl dark:border-gray-800/50 dark:bg-gray-900/80"
                initial={{ y: -100 }}
                animate={{ y: 0 }}
                transition={{ type: 'spring', stiffness: 100 }}
            >
                <div className="container mx-auto px-4">
                    <div className="flex h-20 items-center justify-between">
                        <Link href="/send-money/recipient">
                            <motion.button
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                className="flex items-center gap-2 rounded-xl px-4 py-2 text-gray-600 transition-all hover:bg-gray-100 hover:text-gray-900 dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-white"
                            >
                                <ArrowLeft className="h-5 w-5" />
                                <span className="hidden font-medium sm:inline">Back</span>
                            </motion.button>
                        </Link>
                        <motion.h1
                            className="absolute left-1/2 -translate-x-1/2 text-xl font-bold bg-gradient-to-r from-[#c00101] to-[#8f0101] bg-clip-text text-transparent sm:text-2xl"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                        >
                            Confirm Transfer
                        </motion.h1>
                        <Badge variant="secondary" className="hidden gap-1.5 px-3 py-1.5 sm:flex">
                            <Shield className="h-3.5 w-3.5 text-green-600" />
                            <span className="text-xs font-semibold">Secure</span>
                        </Badge>
                    </div>
                </div>
            </motion.header>

            {/* Step Indicators */}
            <div className="flex justify-center pt-6">
                <div className="flex items-center gap-2">
                    {[1, 2, 3].map((s) => (
                        <div key={s} className={`h-2 w-10 rounded-full transition-all ${s <= 3 ? 'bg-gradient-to-r from-[#c00101] to-[#8f0101]' : 'bg-gray-200 dark:bg-gray-800'}`} />
                    ))}
                </div>
            </div>

            <main className="container relative mx-auto px-4 py-8">
                <div className="mx-auto max-w-lg space-y-6">

                    {/* Amount Summary Card */}
                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
                        <Card className="overflow-hidden border-0 shadow-2xl shadow-[#c00101]/10 rounded-2xl">
                            <div className="bg-gradient-to-br from-[#c00101] to-[#8f0101] p-6 text-white">
                                <div className="flex items-center gap-3 mb-2">
                                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/20">
                                        <TrendingDown className="h-5 w-5 text-white" />
                                    </div>
                                    <div>
                                        <p className="text-sm text-white/80">You are sending</p>
                                        <h2 className="text-3xl font-bold">
                                            {quote.sourceCurrency} {quote.sourceAmount.toFixed(2)}
                                        </h2>
                                    </div>
                                </div>
                                <p className="mt-3 text-sm text-white/70">
                                    1 {quote.sourceCurrency} = {quote.exchangeRate.toFixed(4)} {quote.targetCurrency}
                                </p>
                            </div>

                            <CardContent className="p-6 space-y-3">
                                {/* Fee Breakdown — 4.3 */}
                                <div className="space-y-2 rounded-xl bg-gray-50 p-4 dark:bg-gray-800/50">
                                    <div className="flex justify-between text-sm">
                                        <span className="text-gray-500 dark:text-gray-400">Transfer amount</span>
                                        <span className="font-medium text-gray-900 dark:text-white">
                                            {quote.sourceCurrency} {quote.sourceAmount.toFixed(2)}
                                        </span>
                                    </div>
                                    <div className="flex justify-between text-sm">
                                        <span className="text-gray-500 dark:text-gray-400">Transfer fee (1%)</span>
                                        <span className="font-medium text-red-600 dark:text-red-400">
                                            - {quote.sourceCurrency} {(quote.fees.transferFee || 0).toFixed(2)}
                                        </span>
                                    </div>
                                    <div className="flex justify-between text-sm">
                                        <span className="text-gray-500 dark:text-gray-400">Service fee (flat)</span>
                                        <span className="font-medium text-red-600 dark:text-red-400">
                                            - {quote.sourceCurrency} {(quote.fees.serviceFee || 2.50).toFixed(2)}
                                        </span>
                                    </div>
                                    {(quote.fees.taxAmount || 0) > 0 && (
                                        <div className="flex justify-between text-sm">
                                            <span className="text-gray-500 dark:text-gray-400">GST (18% on service fee)</span>
                                            <span className="font-medium text-red-600 dark:text-red-400">
                                                - {quote.sourceCurrency} {(quote.fees.taxAmount || 0).toFixed(2)}
                                            </span>
                                        </div>
                                    )}
                                    {quote.fees.promoDiscountAmount && quote.fees.promoDiscountAmount > 0 && (
                                        <div className="flex justify-between text-sm text-green-600 dark:text-green-400 font-medium bg-green-50 dark:bg-green-900/20 p-2 rounded-lg">
                                            <span>Promo ({quote.fees.promoCode})</span>
                                            <span>
                                                - {quote.sourceCurrency} {quote.fees.promoDiscountAmount.toFixed(2)}
                                            </span>
                                        </div>
                                    )}
                                    <div className="border-t-2 border-dashed border-gray-200 pt-3 dark:border-gray-700">
                                        <div className="flex items-center justify-between">
                                            <span className="font-semibold text-gray-900 dark:text-white">Total deducted</span>
                                            <span className="text-xl font-bold text-gray-900 dark:text-white">
                                                {quote.sourceCurrency} {totalPayable.toFixed(2)}
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                {/* Recipient Gets */}
                                <div className="flex items-center justify-between rounded-xl border-2 border-green-100 bg-green-50 p-4 dark:border-green-900 dark:bg-green-950/20">
                                    <div>
                                        <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Recipient gets</p>
                                        <p className="text-2xl font-bold bg-gradient-to-r from-[#c00101] to-[#8f0101] bg-clip-text text-transparent">
                                            {quote.targetCurrency} {quote.targetAmount.toFixed(2)}
                                        </p>
                                    </div>
                                    <div className="flex items-center gap-1">
                                        <Zap className="h-4 w-4 text-yellow-500" />
                                        <span className="text-xs text-gray-500">2-5 min</span>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </motion.div>

                    {/* Recipient Card */}
                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
                        <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-lg dark:border-gray-800 dark:bg-gray-900">
                            <div className="mb-4 flex items-center justify-between">
                                <h3 className="font-bold text-gray-900 dark:text-white">Sending to</h3>
                                <Link href="/send-money/recipient">
                                    <Button variant="link" className="h-auto p-0 text-[#c00101] dark:text-red-400">
                                        Change
                                    </Button>
                                </Link>
                            </div>
                            <div className="flex items-center gap-4">
                                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-red-100 to-rose-100 dark:from-red-950 dark:to-rose-950">
                                    <span className="text-xl font-bold text-[#c00101]">
                                        {recipient.name.charAt(0).toUpperCase()}
                                    </span>
                                </div>
                                <div>
                                    <p className="font-bold text-gray-900 dark:text-white text-lg">{recipient.name}</p>
                                    <p className="text-sm text-gray-500">{recipient.bank}</p>
                                    <p className="text-sm text-gray-400">
                                        ••••{recipient.accountNumber.slice(-4)} · {recipient.country}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </motion.div>

                    {/* Security Note */}
                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
                        <Alert className="border-blue-200 bg-blue-50 dark:border-blue-900 dark:bg-blue-950/20">
                            <Shield className="h-4 w-4 text-blue-600" />
                            <AlertTitle className="text-blue-800 dark:text-blue-300">Secured Transfer</AlertTitle>
                            <AlertDescription className="text-blue-700 dark:text-blue-400 text-sm">
                                Your transfer is protected by 256-bit encryption. A unique transaction ID will be generated upon confirmation.
                            </AlertDescription>
                        </Alert>
                    </motion.div>

                    {/* Confirm Button */}
                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
                        <Button
                            className="group relative w-full overflow-hidden rounded-2xl bg-gradient-to-r from-[#c00101] to-[#8f0101] py-7 text-lg font-semibold shadow-2xl shadow-[#c00101]/50 hover:shadow-[#c00101]/60 disabled:opacity-50"
                            disabled={!recipient || isPending}
                            onClick={handleConfirm}
                            id="confirm-send-button"
                        >
                            <motion.div
                                className="absolute inset-0 bg-gradient-to-r from-[#a00101] to-[#6f0000] opacity-0 group-hover:opacity-100 transition-opacity"
                            />
                            <span className="relative z-10 flex items-center justify-center gap-3">
                                {isPending ? (
                                    <>
                                        <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" />
                                        Processing Transfer...
                                    </>
                                ) : (
                                    <>
                                        <Receipt className="h-5 w-5" />
                                        Confirm & Send {quote.sourceCurrency} {totalPayable.toFixed(2)}
                                    </>
                                )}
                            </span>
                        </Button>
                        <p className="mt-3 text-center text-xs text-gray-500 dark:text-gray-400">
                            By confirming, you authorize Remnika to debit {quote.sourceCurrency} {totalPayable.toFixed(2)} from your wallet.
                        </p>
                    </motion.div>
                </div>
            </main>
        </div>
    )
}
