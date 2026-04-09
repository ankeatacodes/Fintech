'use client'

import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowLeft, ShieldCheck, Check, Loader2, CheckCircle2, Clock, XCircle, ArrowRight, RefreshCw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { kycService, KYCStatus } from '@/lib/services/kyc-service'
import { toast } from 'sonner'
import { useRouter } from 'next/navigation'

export default function KYCPage() {
    const router = useRouter()
    const [step, setStep] = useState(1) // 1: Intro, 6: Status
    const [isLoading, setIsLoading] = useState(false)
    const [initialLoading, setInitialLoading] = useState(true)
    const [statusData, setStatusData] = useState<KYCStatus | null>(null)

    useEffect(() => {
        const checkStatus = async () => {
            try {
                const status = await kycService.getKYCStatus()
                setStatusData(status)
                if (status.kycStatus !== 'NOT_SUBMITTED') {
                    setStep(6)
                }
            } catch (error) {
                console.error("Failed to fetch KYC status", error)
            } finally {
                setInitialLoading(false)
            }
        }
        checkStatus()
    }, [])

    const handleDiditStart = async () => {
        setIsLoading(true)
        try {
            const response = await kycService.startDiditKyc()
            if (response.redirectUrl) {
                window.location.href = response.redirectUrl
            } else {
                toast.error("Invalid response from verification service")
            }
        } catch (error: any) {
            console.error("Didit Start Error:", error)
            toast.error(error.message || "Failed to start verification")
        } finally {
            setIsLoading(false)
        }
    }

    if (step === 6) {
        const state = statusData?.kycStatus === 'VERIFIED' ? 'verified' :
                      (statusData?.kycStatus === 'FAILED' || statusData?.kycStatus === 'REJECTED') ? 'failed' : 'pending';

        return (
            <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden bg-gray-50 dark:bg-[#0a0a0a]">
                {/* Ambient background orbs */}
                <div className="absolute inset-0 pointer-events-none">
                    <div
                        className="absolute top-[-20%] left-[-10%] w-[600px] h-[600px] rounded-full opacity-20 blur-3xl"
                        style={{
                            background: state === 'verified'
                                ? 'radial-gradient(circle, #22c55e, transparent)'
                                : state === 'failed'
                                    ? 'radial-gradient(circle, #ef4444, transparent)'
                                    : 'radial-gradient(circle, #f59e0b, transparent)',
                            animation: 'gradient-shift 8s ease-in-out infinite',
                        }}
                    />
                    <div
                        className="absolute bottom-[-20%] right-[-10%] w-[500px] h-[500px] rounded-full opacity-15 blur-3xl"
                        style={{
                            background: state === 'verified'
                                ? 'radial-gradient(circle, #16a34a, transparent)'
                                : state === 'failed'
                                    ? 'radial-gradient(circle, #dc2626, transparent)'
                                    : 'radial-gradient(circle, #d97706, transparent)',
                            animation: 'gradient-shift-reverse 10s ease-in-out infinite',
                        }}
                    />
                </div>

                {/* ───── HEADER ───── */}
                <header className="absolute border-b border-gray-200 bg-white/80 backdrop-blur-md px-4 py-4 dark:border-gray-800 dark:bg-gray-900/80 w-full top-0 z-50">
                    <div className="container mx-auto flex items-center justify-between max-w-md">
                        <Button variant="ghost" size="icon" onClick={() => router.push('/dashboard')}>
                            <ArrowLeft className="h-5 w-5" />
                        </Button>
                        <h1 className="text-lg font-bold">Verification Status</h1>
                        <div className="w-10" />
                    </div>
                </header>

                <AnimatePresence mode="wait">
                    {/* ───── VERIFIED STATE ───── */}
                    {state === 'verified' && (
                        <motion.div
                            key="verified"
                            initial={{ opacity: 0, scale: 0.85 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ type: 'spring', stiffness: 200, damping: 18 }}
                            className="relative z-10 w-full max-w-md mt-16"
                        >
                            <div className="rounded-3xl border border-green-200/40 bg-white/90 dark:bg-white/5 backdrop-blur-2xl shadow-2xl shadow-green-500/10 p-10 text-center space-y-8">
                                <div className="flex justify-center">
                                    <div className="relative">
                                        {[...Array(8)].map((_, i) => (
                                            <motion.div
                                                key={i}
                                                className="absolute w-2 h-2 rounded-full bg-green-400"
                                                style={{ top: '50%', left: '50%' }}
                                                initial={{ x: '-50%', y: '-50%', scale: 0, opacity: 1 }}
                                                animate={{
                                                    x: `calc(-50% + ${Math.cos((i / 8) * Math.PI * 2) * 60}px)`,
                                                    y: `calc(-50% + ${Math.sin((i / 8) * Math.PI * 2) * 60}px)`,
                                                    scale: [0, 1.2, 0],
                                                    opacity: [1, 1, 0],
                                                }}
                                                transition={{ delay: 0.3 + i * 0.04, duration: 0.8 }}
                                            />
                                        ))}
                                        <motion.div
                                            className="relative h-24 w-24 rounded-full bg-gradient-to-br from-green-400 to-green-600 flex items-center justify-center shadow-lg shadow-green-500/30"
                                            initial={{ scale: 0 }}
                                            animate={{ scale: 1 }}
                                            transition={{ type: 'spring', stiffness: 260, damping: 15, delay: 0.1 }}
                                        >
                                            <motion.div
                                                initial={{ pathLength: 0, opacity: 0 }}
                                                animate={{ pathLength: 1, opacity: 1 }}
                                                transition={{ delay: 0.35, duration: 0.5 }}
                                            >
                                                <CheckCircle2 className="h-12 w-12 text-white" strokeWidth={2.5} />
                                            </motion.div>
                                        </motion.div>
                                    </div>
                                </div>

                                <motion.div
                                    className="space-y-3"
                                    initial={{ opacity: 0, y: 12 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: 0.5 }}
                                >
                                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 text-xs font-semibold tracking-wide uppercase">
                                        <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                                        Identity Verified
                                    </div>
                                    <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                                        You're all set! 🎉
                                    </h1>
                                    <p className="text-gray-500 dark:text-gray-400 text-sm leading-relaxed">
                                        Your identity has been successfully verified. You now have full access to all Remnika features.
                                    </p>
                                </motion.div>

                                <motion.div
                                    className="grid grid-cols-3 gap-3"
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: 0.65 }}
                                >
                                    {[
                                        { label: 'Send Money', emoji: '💸' },
                                        { label: 'Add Funds', emoji: '💳' },
                                        { label: 'Full Limits', emoji: '🔓' },
                                    ].map(feature => (
                                        <div
                                            key={feature.label}
                                            className="rounded-2xl bg-green-50 dark:bg-green-900/20 p-3 text-center space-y-1"
                                        >
                                            <div className="text-2xl">{feature.emoji}</div>
                                            <div className="text-xs font-medium text-green-700 dark:text-green-400">{feature.label}</div>
                                        </div>
                                    ))}
                                </motion.div>

                                <motion.div
                                    className="space-y-3"
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    transition={{ delay: 0.8 }}
                                >
                                    <Link href="/dashboard">
                                        <button className="w-full flex items-center justify-center gap-2 py-3.5 rounded-2xl bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white font-semibold shadow-lg shadow-green-500/25 transition-all duration-200 hover:scale-[1.02] active:scale-[0.98]">
                                            Go to Dashboard
                                            <ArrowRight className="h-4 w-4" />
                                        </button>
                                    </Link>
                                </motion.div>
                            </div>
                        </motion.div>
                    )}

                    {/* ───── PENDING STATE ───── */}
                    {state === 'pending' && (
                        <motion.div
                            key="pending"
                            initial={{ opacity: 0, scale: 0.92 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.4 }}
                            className="relative z-10 w-full max-w-md mt-16"
                        >
                            <div className="rounded-3xl border border-amber-200/40 bg-white/90 dark:bg-white/5 backdrop-blur-2xl shadow-2xl shadow-amber-500/10 p-10 text-center space-y-8">
                                <div className="flex justify-center">
                                    <div className="relative h-24 w-24 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center shadow-lg shadow-amber-500/30">
                                        <Clock className="h-12 w-12 text-white" />
                                    </div>
                                </div>

                                <div className="space-y-3">
                                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400 text-xs font-semibold tracking-wide uppercase">
                                        <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
                                        Under Review
                                    </div>
                                    <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                                        Verification Pending
                                    </h1>
                                    <p className="text-gray-500 dark:text-gray-400 text-sm leading-relaxed">
                                        Didit is reviewing your documents. This typically takes a few minutes. You'll receive
                                        a notification once the review is complete.
                                    </p>
                                </div>

                                <div className="rounded-2xl bg-amber-50 dark:bg-amber-900/20 p-4 text-left space-y-2">
                                    {['Documents received', 'Identity check queued', 'Manual review if needed'].map((step, i) => (
                                        <div key={step} className="flex items-center gap-3 text-sm">
                                            <div className={`h-6 w-6 rounded-full flex items-center justify-center text-xs font-bold ${i === 0 || i === 1 ? 'bg-amber-500 text-white' : 'bg-amber-200 dark:bg-amber-900 text-amber-600 dark:text-amber-300'}`}>
                                                {i === 0 || i === 1 ? '✓' : i + 1}
                                            </div>
                                            <span className={i === 0 || i === 1 ? 'text-amber-700 dark:text-amber-300 font-medium' : 'text-gray-500 dark:text-gray-400'}>
                                                {step}
                                            </span>
                                        </div>
                                    ))}
                                </div>

                                <div className="space-y-3">
                                    <button
                                        onClick={() => window.location.reload()}
                                        className="w-full flex items-center justify-center gap-2 py-3.5 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white font-semibold shadow-lg shadow-amber-500/25 transition-all duration-200 hover:scale-[1.02] active:scale-[0.98]"
                                    >
                                        <RefreshCw className="h-4 w-4" />
                                        Check Status Again
                                    </button>
                                </div>
                            </div>
                        </motion.div>
                    )}

                    {/* ───── FAILED STATE ───── */}
                    {state === 'failed' && (
                        <motion.div
                            key="failed"
                            initial={{ opacity: 0, scale: 0.92 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.4 }}
                            className="relative z-10 w-full max-w-md mt-16"
                        >
                            <div className="rounded-3xl border border-red-200/40 bg-white/90 dark:bg-white/5 backdrop-blur-2xl shadow-2xl shadow-red-500/10 p-10 text-center space-y-8">
                                <div className="flex justify-center">
                                    <motion.div
                                        className="relative h-24 w-24 rounded-full bg-gradient-to-br from-red-500 to-rose-600 flex items-center justify-center shadow-lg shadow-red-500/30"
                                        initial={{ rotate: -10 }}
                                        animate={{ rotate: [0, -8, 8, -5, 5, 0] }}
                                        transition={{ delay: 0.2, duration: 0.6 }}
                                    >
                                        <XCircle className="h-12 w-12 text-white" />
                                    </motion.div>
                                </div>

                                <div className="space-y-3">
                                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 text-xs font-semibold tracking-wide uppercase">
                                        <span className="w-2 h-2 rounded-full bg-red-500" />
                                        Verification Failed
                                    </div>
                                    <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                                        We couldn't verify your identity
                                    </h1>
                                    <p className="text-gray-500 dark:text-gray-400 text-sm leading-relaxed">
                                        The verification was unsuccessful. Please ensure your documents are clear, valid, and not expired.
                                    </p>
                                </div>

                                <div className="space-y-3">
                                    <button 
                                        onClick={() => setStep(1)} 
                                        className="w-full flex items-center justify-center gap-2 py-3.5 rounded-2xl bg-gradient-to-r from-[#c00101] to-[#8f0101] hover:from-[#a00000] hover:to-[#700000] text-white font-semibold shadow-lg shadow-[#c00101]/25 transition-all duration-200 hover:scale-[1.02] active:scale-[0.98]">
                                        Try Again
                                        <ArrowRight className="h-4 w-4" />
                                    </button>
                                </div>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
            <header className="border-b border-gray-200 bg-white px-4 py-4 dark:border-gray-800 dark:bg-gray-900 sticky top-0 z-50">
                <div className="container mx-auto flex items-center justify-between max-w-md">
                    <Button variant="ghost" size="icon" onClick={() => router.push('/dashboard')}>
                        <ArrowLeft className="h-5 w-5" />
                    </Button>
                    <h1 className="text-lg font-bold">Identity Verification</h1>
                    <div className="w-10" />
                </div>
            </header>

            <main className="container mx-auto max-w-md px-4 py-8 pb-24">
                {initialLoading ? (
                    <div className="flex justify-center py-20">
                        <Loader2 className="h-8 w-8 animate-spin text-[#c00101]" />
                    </div>
                ) : (
                    <AnimatePresence mode="wait">
                        {step === 1 && (
                        <motion.div
                            key="intro"
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            className="space-y-6"
                        >
                            <div className="text-center space-y-4 pt-8">
                                <div className="mx-auto h-20 w-20 rounded-full bg-red-100 flex items-center justify-center text-[#c00101] dark:bg-red-900/30">
                                    <ShieldCheck className="h-10 w-10" />
                                </div>
                                <h2 className="text-2xl font-bold">Verify your identity with Didit</h2>
                                <p className="text-gray-500">
                                    We use Didit Identity to securely verify your documents. It takes less than 2 minutes.
                                </p>
                            </div>

                            <Button onClick={handleDiditStart} className="w-full bg-[#c00101] hover:bg-[#a00101] text-lg py-6" disabled={isLoading}>
                                {isLoading ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Preparing...</> : "Start Verification"}
                            </Button>
                        </motion.div>
                    )}
                </AnimatePresence>
                )}
            </main>
        </div>
    )
}
