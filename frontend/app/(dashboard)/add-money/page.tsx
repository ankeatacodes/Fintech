'use client'

import { useState, useEffect, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowLeft, CreditCard, Building2, Check, Shield, Zap, Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { useWiseAddMoney } from '@/hooks/use-wallet'

const QUICK_AMOUNTS = [50, 100, 250, 500, 1000]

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
}

function AddMoneyContent() {
    const router = useRouter()
    const searchParams = useSearchParams()
    const currency = searchParams.get('currency') || 'USD'
    const meta = CURRENCY_META[currency] || { symbol: currency, flag: '🌍' }

    const [amount, setAmount] = useState('')
    const [method, setMethod] = useState<'card' | 'bank'>('card')
    const [step, setStep] = useState<'input' | 'processing' | 'success'>('input')
    const [errorMsg, setErrorMsg] = useState('')

    const { mutateAsync: wiseAddMoney } = useWiseAddMoney()

    const parsedAmount = parseFloat(amount)
    const isValid = !isNaN(parsedAmount) && parsedAmount > 0

    const handleQuickAmount = (a: number) => setAmount(String(a))

    const handleDeposit = async () => {
        if (!isValid) return
        setStep('processing')
        setErrorMsg('')
        try {
            await wiseAddMoney({
                amount: parsedAmount,
                currency,
                reference: `Top-up via ${method === 'card' ? 'Card' : 'Bank Transfer'}`
            })
            setStep('success')
        } catch (err: any) {
            const msg = err?.response?.data?.message || err?.message || 'Something went wrong. Please try again.'
            setErrorMsg(msg)
            setStep('input')
        }
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-red-50 via-white to-rose-50 dark:from-gray-950 dark:via-gray-900 dark:to-red-950">
            {/* Animated background blobs */}
            <div className="pointer-events-none fixed inset-0 overflow-hidden">
                <motion.div
                    className="absolute -top-40 -right-40 h-96 w-96 rounded-full bg-gradient-to-br from-red-400/20 to-orange-400/20 blur-3xl"
                    animate={{ scale: [1, 1.2, 1], rotate: [0, 90, 0] }}
                    transition={{ duration: 20, repeat: Infinity }}
                />
                <motion.div
                    className="absolute -bottom-40 -left-40 h-96 w-96 rounded-full bg-gradient-to-br from-rose-400/20 to-red-400/20 blur-3xl"
                    animate={{ scale: [1.2, 1, 1.2], rotate: [90, 0, 90] }}
                    transition={{ duration: 25, repeat: Infinity }}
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
                        <Link href="/dashboard">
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
                            Add Money
                        </motion.h1>

                        <Badge variant="secondary" className="hidden gap-1.5 px-3 py-1.5 sm:flex">
                            <Shield className="h-3.5 w-3.5 text-green-600" />
                            <span className="text-xs font-semibold">Powered by Wise</span>
                        </Badge>
                    </div>
                </div>
            </motion.header>

            <main className="container relative mx-auto px-4 py-10">
                <div className="mx-auto max-w-lg space-y-6">
                    <AnimatePresence mode="wait">

                        {/* ─── SUCCESS ───────────────────────────────────── */}
                        {step === 'success' && (
                            <motion.div
                                key="success"
                                initial={{ opacity: 0, scale: 0.8 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.8 }}
                                className="flex flex-col items-center justify-center py-20 text-center gap-6"
                            >
                                <div className="flex h-24 w-24 items-center justify-center rounded-full bg-green-100 text-green-600 dark:bg-green-900/30">
                                    <Check className="h-12 w-12" />
                                </div>
                                <div>
                                    <h2 className="text-3xl font-bold text-gray-900 dark:text-white">Money Added!</h2>
                                    <p className="mt-2 text-gray-600 dark:text-gray-400">
                                        {meta.symbol}{parsedAmount.toFixed(2)} has been credited to your {currency} wallet via Wise.
                                    </p>
                                </div>
                                <div className="flex gap-3">
                                    <Button
                                        onClick={() => { setAmount(''); setStep('input') }}
                                        variant="outline"
                                        className="rounded-xl"
                                    >
                                        <Plus className="mr-2 h-4 w-4" />
                                        Add More
                                    </Button>
                                    <Button
                                        onClick={() => router.push('/dashboard')}
                                        className="rounded-xl bg-gradient-to-r from-[#c00101] to-[#8f0101] text-white hover:opacity-90"
                                    >
                                        Go to Dashboard
                                    </Button>
                                </div>
                            </motion.div>
                        )}

                        {/* ─── PROCESSING ────────────────────────────────── */}
                        {step === 'processing' && (
                            <motion.div
                                key="processing"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                className="flex flex-col items-center justify-center py-20 gap-6 text-center"
                            >
                                {/* Wise-branded spinner */}
                                <div className="relative h-24 w-24">
                                    <div className="absolute inset-0 rounded-full border-4 border-gray-200 dark:border-gray-800" />
                                    <div className="absolute inset-0 animate-spin rounded-full border-4 border-t-[#c00101] border-transparent" />
                                    <div className="absolute inset-3 flex items-center justify-center rounded-full bg-gradient-to-br from-[#c00101] to-[#8f0101]">
                                        <Zap className="h-6 w-6 text-white" />
                                    </div>
                                </div>
                                <div>
                                    <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Processing via Wise</h2>
                                    <p className="mt-2 text-gray-500 dark:text-gray-400">
                                        Crediting {meta.symbol}{parsedAmount.toFixed(2)} to your {currency} wallet…
                                    </p>
                                </div>
                            </motion.div>
                        )}

                        {/* ─── INPUT ─────────────────────────────────────── */}
                        {step === 'input' && (
                            <motion.div
                                key="input"
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -20 }}
                                className="space-y-5"
                            >
                                {/* Wise banner */}
                                <Card className="overflow-hidden border-0 shadow-2xl shadow-[#c00101]/10 rounded-2xl">
                                    <div className="bg-gradient-to-br from-[#c00101] to-[#8f0101] p-6 text-white">
                                        <div className="flex items-center gap-3 mb-1">
                                            <span className="text-3xl">{meta.flag}</span>
                                            <div>
                                                <p className="text-sm text-white/80">Adding to</p>
                                                <h2 className="text-2xl font-bold">{currency} Wallet</h2>
                                            </div>
                                            <div className="ml-auto flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1.5">
                                                <Zap className="h-3.5 w-3.5" />
                                                <span className="text-xs font-semibold">Wise Sandbox</span>
                                            </div>
                                        </div>
                                    </div>

                                    <CardContent className="p-6 space-y-5">
                                        {/* Amount input */}
                                        <div>
                                            <label className="mb-2 block text-sm font-medium text-gray-500">Amount to deposit</label>
                                            <div className="flex items-center gap-2 rounded-xl border-2 border-gray-200 bg-gray-50 px-4 py-3 focus-within:border-[#c00101] transition-colors dark:border-gray-700 dark:bg-gray-800/50">
                                                <span className="text-2xl font-bold text-gray-400">{meta.symbol}</span>
                                                <input
                                                    type="number"
                                                    value={amount}
                                                    onChange={(e) => setAmount(e.target.value)}
                                                    placeholder="0.00"
                                                    min="1"
                                                    className="w-full bg-transparent text-3xl font-bold outline-none placeholder:text-gray-300 dark:text-white"
                                                    autoFocus
                                                />
                                            </div>
                                        </div>

                                        {/* Quick amounts */}
                                        <div>
                                            <label className="mb-2 block text-xs font-medium text-gray-400 uppercase tracking-wide">Quick select</label>
                                            <div className="flex flex-wrap gap-2">
                                                {QUICK_AMOUNTS.map((a) => (
                                                    <button
                                                        key={a}
                                                        onClick={() => handleQuickAmount(a)}
                                                        className={`rounded-lg border px-4 py-2 text-sm font-semibold transition-all ${amount === String(a)
                                                                ? 'border-[#c00101] bg-red-50 text-[#c00101] dark:bg-red-950/30 dark:text-red-300'
                                                                : 'border-gray-200 hover:border-gray-300 text-gray-700 dark:border-gray-700 dark:text-gray-300'
                                                            }`}
                                                    >
                                                        {meta.symbol}{a}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>

                                        {/* Payment method */}
                                        <div>
                                            <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">Payment Method</label>
                                            <div className="grid grid-cols-2 gap-3">
                                                <button
                                                    onClick={() => setMethod('card')}
                                                    className={`relative flex items-center gap-3 rounded-xl border-2 p-4 transition-all text-left ${method === 'card'
                                                            ? 'border-[#c00101] bg-red-50 dark:bg-red-950/30'
                                                            : 'border-gray-200 hover:border-gray-300 dark:border-gray-700'
                                                        }`}
                                                >
                                                    <CreditCard className={`h-5 w-5 ${method === 'card' ? 'text-[#c00101]' : 'text-gray-400'}`} />
                                                    <div>
                                                        <p className={`text-sm font-bold ${method === 'card' ? 'text-[#c00101] dark:text-red-300' : 'text-gray-700 dark:text-gray-300'}`}>
                                                            Card
                                                        </p>
                                                        <p className="text-xs text-gray-400">•••• 4242</p>
                                                    </div>
                                                    {method === 'card' && <div className="absolute top-2 right-2 h-2 w-2 rounded-full bg-[#c00101]" />}
                                                </button>
                                                <button
                                                    onClick={() => setMethod('bank')}
                                                    className={`relative flex items-center gap-3 rounded-xl border-2 p-4 transition-all text-left ${method === 'bank'
                                                            ? 'border-[#c00101] bg-red-50 dark:bg-red-950/30'
                                                            : 'border-gray-200 hover:border-gray-300 dark:border-gray-700'
                                                        }`}
                                                >
                                                    <Building2 className={`h-5 w-5 ${method === 'bank' ? 'text-[#c00101]' : 'text-gray-400'}`} />
                                                    <div>
                                                        <p className={`text-sm font-bold ${method === 'bank' ? 'text-[#c00101] dark:text-red-300' : 'text-gray-700 dark:text-gray-300'}`}>
                                                            Bank
                                                        </p>
                                                        <p className="text-xs text-gray-400">Instant</p>
                                                    </div>
                                                    {method === 'bank' && <div className="absolute top-2 right-2 h-2 w-2 rounded-full bg-[#c00101]" />}
                                                </button>
                                            </div>
                                        </div>

                                        {/* Error */}
                                        {errorMsg && (
                                            <motion.div
                                                initial={{ opacity: 0, y: -8 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700 dark:bg-red-950/20 dark:border-red-900 dark:text-red-400"
                                            >
                                                {errorMsg}
                                            </motion.div>
                                        )}

                                        {/* Summary row */}
                                        {isValid && (
                                            <motion.div
                                                initial={{ opacity: 0, height: 0 }}
                                                animate={{ opacity: 1, height: 'auto' }}
                                                className="flex items-center justify-between rounded-xl bg-gray-50 px-4 py-3 text-sm dark:bg-gray-800/50"
                                            >
                                                <span className="text-gray-500">You deposit</span>
                                                <span className="font-bold text-gray-900 dark:text-white">
                                                    {meta.symbol}{parsedAmount.toFixed(2)} {currency}
                                                </span>
                                            </motion.div>
                                        )}

                                        {/* CTA */}
                                        <motion.div whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.98 }}>
                                            <Button
                                                onClick={handleDeposit}
                                                disabled={!isValid}
                                                className="group relative w-full overflow-hidden rounded-2xl bg-gradient-to-r from-[#c00101] to-[#8f0101] py-7 text-lg font-semibold shadow-2xl shadow-[#c00101]/40 hover:shadow-[#c00101]/60 disabled:opacity-40"
                                            >
                                                <motion.div className="absolute inset-0 bg-gradient-to-r from-[#a00101] to-[#6f0000] opacity-0 group-hover:opacity-100 transition-opacity" />
                                                <span className="relative z-10 flex items-center justify-center gap-3">
                                                    <Zap className="h-5 w-5" />
                                                    {isValid ? `Add ${meta.symbol}${parsedAmount.toFixed(2)} via Wise` : 'Enter an amount'}
                                                </span>
                                            </Button>
                                        </motion.div>

                                        <p className="text-center text-xs text-gray-400">
                                            Powered by <strong>Wise Sandbox</strong> · Instant simulated deposits · No real money moved
                                        </p>
                                    </CardContent>
                                </Card>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </main>
        </div>
    )
}

export default function AddMoneyPage() {
    return (
        <Suspense fallback={
            <div className="flex min-h-screen items-center justify-center">
                <div className="h-8 w-8 animate-spin rounded-full border-4 border-[#c00101] border-t-transparent" />
            </div>
        }>
            <AddMoneyContent />
        </Suspense>
    )
}
