'use client'

import React, { useState, useEffect, useCallback } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { CheckCircle2, Clock, XCircle, ShieldCheck, ArrowRight, RefreshCw } from 'lucide-react'
import { kycService } from '@/lib/services/kyc-service'
import Link from 'next/link'

type VerificationState = 'loading' | 'verified' | 'pending' | 'failed'

const POLL_INTERVAL_MS = 3000
const MAX_POLLS = 20 // 60 seconds max polling

export default function KycSuccessPage() {
    const router = useRouter()
    const searchParams = useSearchParams()
    const verificationId = searchParams.get('session_id') ?? searchParams.get('verificationId')

    const [state, setState] = useState<VerificationState>('loading')
    const [pollCount, setPollCount] = useState(0)
    const [dots, setDots] = useState('')

    // Animate loading dots
    useEffect(() => {
        if (state !== 'loading') return
        const interval = setInterval(() => {
            setDots(d => d.length >= 3 ? '' : d + '.')
        }, 500)
        return () => clearInterval(interval)
    }, [state])

    const pollStatus = useCallback(async () => {
        try {
            const status = await kycService.getKYCStatus()
            if (status.kycStatus === 'VERIFIED') {
                setState('verified')
                return true
            }
            if (status.kycStatus === 'REJECTED' || (status.kycStatus as string) === 'FAILED') {
                setState('failed')
                return true
            }
            // Still pending — keep polling
            return false
        } catch {
            return false
        }
    }, [])

    useEffect(() => {
        let timer: ReturnType<typeof setTimeout>

        const run = async () => {
            const done = await pollStatus()
            if (done) return

            setPollCount(c => c + 1)
            if (pollCount >= MAX_POLLS) {
                setState('pending')
                return
            }
            timer = setTimeout(run, POLL_INTERVAL_MS)
        }

        run()
        return () => clearTimeout(timer)
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])

    // Auto-redirect to dashboard on success after 4 s
    useEffect(() => {
        if (state !== 'verified') return
        const t = setTimeout(() => router.push('/dashboard'), 4000)
        return () => clearTimeout(t)
    }, [state, router])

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
                                : 'radial-gradient(circle, #c00101, transparent)',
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
                                : 'radial-gradient(circle, #8f0101, transparent)',
                        animation: 'gradient-shift-reverse 10s ease-in-out infinite',
                    }}
                />
            </div>

            <AnimatePresence mode="wait">
                {/* ───── LOADING STATE ───── */}
                {state === 'loading' && (
                    <motion.div
                        key="loading"
                        initial={{ opacity: 0, scale: 0.92 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.88 }}
                        transition={{ duration: 0.4 }}
                        className="relative z-10 w-full max-w-md"
                    >
                        <div className="rounded-3xl border border-white/20 bg-white/80 dark:bg-white/5 backdrop-blur-2xl shadow-2xl p-10 text-center space-y-8">
                            {/* Pulsing shield icon */}
                            <div className="flex justify-center">
                                <div className="relative">
                                    <div className="absolute inset-0 rounded-full bg-[#c00101]/20 animate-ping" />
                                    <div className="relative h-24 w-24 rounded-full bg-gradient-to-br from-[#c00101] to-[#8f0101] flex items-center justify-center shadow-lg shadow-[#c00101]/30">
                                        <ShieldCheck className="h-12 w-12 text-white" />
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-3">
                                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                                    Checking your verification{dots}
                                </h1>
                                <p className="text-gray-500 dark:text-gray-400 text-sm leading-relaxed">
                                    We&apos;re retrieving the result from Didit. This usually takes a few seconds.
                                </p>
                            </div>

                            {/* Progress bar */}
                            <div className="w-full h-1.5 bg-gray-200 dark:bg-white/10 rounded-full overflow-hidden">
                                <motion.div
                                    className="h-full bg-gradient-to-r from-[#c00101] to-[#8f0101] rounded-full"
                                    initial={{ width: '5%' }}
                                    animate={{ width: `${Math.min(5 + (pollCount / MAX_POLLS) * 90, 95)}%` }}
                                    transition={{ duration: 0.6 }}
                                />
                            </div>

                            <p className="text-xs text-gray-400 dark:text-gray-500">
                                Securing your identity securely
                            </p>
                        </div>
                    </motion.div>
                )}

                {/* ───── VERIFIED STATE ───── */}
                {state === 'verified' && (
                    <motion.div
                        key="verified"
                        initial={{ opacity: 0, scale: 0.85 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ type: 'spring', stiffness: 200, damping: 18 }}
                        className="relative z-10 w-full max-w-md"
                    >
                        <div className="rounded-3xl border border-green-200/40 bg-white/90 dark:bg-white/5 backdrop-blur-2xl shadow-2xl shadow-green-500/10 p-10 text-center space-y-8">
                            {/* Success icon with burst */}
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
                                    You&apos;re all set! 🎉
                                </h1>
                                <p className="text-gray-500 dark:text-gray-400 text-sm leading-relaxed">
                                    Your identity has been successfully verified by Didit. You now have full access to all Remnika features.
                                </p>
                            </motion.div>

                            {/* Feature unlocks */}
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
                                <p className="text-xs text-gray-400 dark:text-gray-500">
                                    Redirecting automatically in 4 seconds…
                                </p>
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
                        className="relative z-10 w-full max-w-md"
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
                                    Verification in Progress
                                </h1>
                                <p className="text-gray-500 dark:text-gray-400 text-sm leading-relaxed">
                                    Didit is reviewing your documents. This typically takes a few minutes. You&apos;ll receive
                                    a notification once the review is complete.
                                </p>
                            </div>

                            <div className="rounded-2xl bg-amber-50 dark:bg-amber-900/20 p-4 text-left space-y-2">
                                {['Documents received', 'Identity check queued', 'Manual review if needed'].map((step, i) => (
                                    <div key={step} className="flex items-center gap-3 text-sm">
                                        <div className={`h-6 w-6 rounded-full flex items-center justify-center text-xs font-bold ${i === 0 ? 'bg-amber-500 text-white' : 'bg-amber-200 dark:bg-amber-900 text-amber-600 dark:text-amber-300'}`}>
                                            {i === 0 ? '✓' : i + 1}
                                        </div>
                                        <span className={i === 0 ? 'text-amber-700 dark:text-amber-300 font-medium' : 'text-gray-500 dark:text-gray-400'}>
                                            {step}
                                        </span>
                                    </div>
                                ))}
                            </div>

                            <div className="space-y-3">
                                <Link href="/dashboard">
                                    <button className="w-full flex items-center justify-center gap-2 py-3.5 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white font-semibold shadow-lg shadow-amber-500/25 transition-all duration-200 hover:scale-[1.02] active:scale-[0.98]">
                                        Back to Dashboard
                                        <ArrowRight className="h-4 w-4" />
                                    </button>
                                </Link>
                                <button
                                    onClick={() => { setState('loading'); setPollCount(0) }}
                                    className="w-full flex items-center justify-center gap-2 py-2.5 rounded-2xl border border-gray-200 dark:border-white/10 text-gray-600 dark:text-gray-400 text-sm font-medium hover:bg-gray-50 dark:hover:bg-white/5 transition-all"
                                >
                                    <RefreshCw className="h-4 w-4" />
                                    Check Again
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
                        className="relative z-10 w-full max-w-md"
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
                                    We couldn&apos;t verify your identity
                                </h1>
                                <p className="text-gray-500 dark:text-gray-400 text-sm leading-relaxed">
                                    The verification was unsuccessful. Please ensure your documents are clear, valid, and not expired, then try again.
                                </p>
                            </div>

                            <div className="rounded-2xl bg-red-50 dark:bg-red-900/20 p-4 space-y-2 text-left">
                                <p className="text-sm font-semibold text-red-700 dark:text-red-400">Common reasons for failure:</p>
                                <ul className="text-sm text-red-600 dark:text-red-300 space-y-1 list-disc list-inside">
                                    <li>Blurry or low-quality document images</li>
                                    <li>Document is expired or not accepted</li>
                                    <li>Face doesn&apos;t match the document photo</li>
                                    <li>Document details are not clearly visible</li>
                                </ul>
                            </div>

                            <div className="space-y-3">
                                <Link href="/dashboard/kyc">
                                    <button className="w-full flex items-center justify-center gap-2 py-3.5 rounded-2xl bg-gradient-to-r from-[#c00101] to-[#8f0101] hover:from-[#a00000] hover:to-[#700000] text-white font-semibold shadow-lg shadow-[#c00101]/25 transition-all duration-200 hover:scale-[1.02] active:scale-[0.98]">
                                        Try Again
                                        <ArrowRight className="h-4 w-4" />
                                    </button>
                                </Link>
                                <Link href="/dashboard">
                                    <button className="w-full py-2.5 rounded-2xl border border-gray-200 dark:border-white/10 text-gray-600 dark:text-gray-400 text-sm font-medium hover:bg-gray-50 dark:hover:bg-white/5 transition-all">
                                        Back to Dashboard
                                    </button>
                                </Link>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    )
}
