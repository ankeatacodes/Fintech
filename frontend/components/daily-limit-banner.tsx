'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { motion, AnimatePresence } from 'framer-motion'
import { AlertTriangle, Upload, X, CheckCircle2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { api } from '@/lib/api'
import { useQuery } from '@tanstack/react-query'

interface DailyLimitData {
    dailyLimit: number
    dailyLimitUsed: number
    requiresDocumentUpload: boolean
}

export function DailyLimitBanner() {
    const { data, isLoading } = useQuery<DailyLimitData>({
        queryKey: ['daily-limit'],
        queryFn: async () => {
            const res = await api.get('/api/transfers/daily-limit') as any
            return res
        },
        staleTime: 30000,
        retry: false,
    })

    const [dismissed, setDismissed] = useState(false)

    if (isLoading || !data || dismissed) return null

    const used = Number(data.dailyLimitUsed) || 0
    const limit = Number(data.dailyLimit) || 500000
    const pct = Math.min((used / limit) * 100, 100)
    const remaining = Math.max(limit - used, 0)
    const isNearLimit = pct >= 70
    const isAtLimit = pct >= 99

    if (!isNearLimit && !data.requiresDocumentUpload) return null

    const currency = limit >= 10000 ? (limit > 20000 ? '₹' : '€') : '₹'

    return (
        <AnimatePresence>
            <motion.div
                initial={{ opacity: 0, y: -10, height: 0 }}
                animate={{ opacity: 1, y: 0, height: 'auto' }}
                exit={{ opacity: 0, y: -10, height: 0 }}
                className={`mx-auto mb-6 max-w-4xl rounded-2xl border p-4 ${isAtLimit
                    ? 'border-red-300 bg-red-50 dark:border-red-800 dark:bg-red-950/30'
                    : 'border-amber-300 bg-amber-50 dark:border-amber-800 dark:bg-amber-950/30'
                    }`}
            >
                <div className="flex items-start gap-3">
                    <AlertTriangle className={`h-5 w-5 mt-0.5 shrink-0 ${isAtLimit ? 'text-red-600' : 'text-amber-600'}`} />
                    <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between mb-2">
                            <p className={`font-semibold text-sm ${isAtLimit ? 'text-red-700 dark:text-red-300' : 'text-amber-700 dark:text-amber-300'}`}>
                                {isAtLimit ? 'Daily Transfer Limit Reached' : 'Approaching Daily Transfer Limit'}
                            </p>
                            <button onClick={() => setDismissed(true)} className="text-gray-400 hover:text-gray-600 ml-2">
                                <X className="h-4 w-4" />
                            </button>
                        </div>

                        {/* Progress Bar */}
                        <div className="mb-2">
                            <div className="flex justify-between text-xs text-gray-500 mb-1">
                                <span>{currency}{used.toLocaleString()} used</span>
                                <span>{currency}{remaining.toLocaleString()} remaining of {currency}{limit.toLocaleString()}</span>
                            </div>
                            <div className="h-2 rounded-full bg-gray-200 dark:bg-gray-700 overflow-hidden">
                                <motion.div
                                    initial={{ width: 0 }}
                                    animate={{ width: `${pct}%` }}
                                    transition={{ duration: 0.8, ease: 'easeOut' }}
                                    className={`h-full rounded-full ${pct >= 99 ? 'bg-red-500' : pct >= 80 ? 'bg-amber-500' : 'bg-yellow-400'}`}
                                />
                            </div>
                        </div>

                        {data.requiresDocumentUpload && (
                            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between mt-3">
                                <p className={`text-xs ${isAtLimit ? 'text-red-600 dark:text-red-400' : 'text-amber-700 dark:text-amber-400'}`}>
                                    Upload your <strong>Passport</strong> or <strong>Utility Bill</strong> to unlock ₹5,00,000 / €10,000 daily limit.
                                </p>
                                <Link href="/settings/upgrade-limit" className="shrink-0">
                                    <Button size="sm" className={`gap-1.5 rounded-xl text-xs ${isAtLimit
                                        ? 'bg-gradient-to-r from-[#c00101] to-[#8f0101] text-white shadow-sm'
                                        : 'bg-amber-600 hover:bg-amber-700 text-white'}`}>
                                        <Upload className="h-3.5 w-3.5" />
                                        Upgrade Limit
                                    </Button>
                                </Link>
                            </div>
                        )}
                    </div>
                </div>
            </motion.div>
        </AnimatePresence>
    )
}
