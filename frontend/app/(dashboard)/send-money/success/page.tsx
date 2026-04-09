'use client'

import { useEffect } from 'react'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { CheckCircle2, Home, FileText, Copy, ArrowRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { useSendMoneyStore } from '@/hooks/use-send-money-store'
import { useToast } from '@/components/ui/use-toast'
import confetti from 'canvas-confetti'

export default function SuccessPage() {
    const { quote, recipient, transactionResult, reset } = useSendMoneyStore()
    const { toast } = useToast()

    useEffect(() => {
        const duration = 3 * 1000
        const animationEnd = Date.now() + duration
        const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 0 }
        const randomInRange = (min: number, max: number) => Math.random() * (max - min) + min

        const interval: any = setInterval(() => {
            const timeLeft = animationEnd - Date.now()
            if (timeLeft <= 0) return clearInterval(interval)
            const particleCount = 50 * (timeLeft / duration)
            confetti({ ...defaults, particleCount, origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 } })
            confetti({ ...defaults, particleCount, origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 } })
        }, 250)
        return () => clearInterval(interval)
    }, [])

    // Use backend result if available, fallback to quote store
    const txnId = transactionResult?.transactionId || quote?.quoteId || 'N/A'
    const gwRef = transactionResult?.gatewayReference || '—'
    const sourceAmt = transactionResult?.sourceAmount ?? quote?.sourceAmount ?? 0
    const sourceCur = transactionResult?.sourceCurrency ?? quote?.sourceCurrency ?? ''
    const targetAmt = transactionResult?.targetAmount ?? quote?.targetAmount ?? 0
    const targetCur = transactionResult?.targetCurrency ?? quote?.targetCurrency ?? ''
    const appliedRate = transactionResult?.appliedRate ?? quote?.exchangeRate ?? 0
    const transferFee = transactionResult?.transferFee ?? quote?.fees?.transferFee ?? 0
    const serviceFee = transactionResult?.serviceFee ?? quote?.fees?.serviceFee ?? 0
    const taxAmount = transactionResult?.taxAmount ?? 0
    const totalPayable = transactionResult?.totalPayable ?? sourceAmt
    const recipientName = transactionResult?.recipientName ?? recipient?.name ?? ''
    const recipientBank = transactionResult?.recipientBank ?? recipient?.bank ?? ''
    const timestamp = transactionResult?.timestamp
        ? new Date(transactionResult.timestamp).toLocaleString()
        : new Date().toLocaleString()

    const copyTxnId = () => {
        navigator.clipboard.writeText(txnId)
        toast({ title: 'Copied!', description: `Transaction ID ${txnId} copied.` })
    }

    return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-br from-red-50 via-white to-rose-50 p-4 dark:from-gray-950 dark:via-gray-900 dark:to-red-950 print:bg-white print:p-0">

            {/* ── Printable Receipt ────────────────────────────────────────── */}
            <div className="hidden print:block print:w-full print:max-w-2xl print:mx-auto print:p-8">
                <div className="text-center border-b-2 pb-8 mb-8">
                    <div className="flex justify-center mb-4">
                        <div className="h-16 w-16 bg-gradient-to-br from-[#c00101] to-[#8f0101] rounded-xl flex items-center justify-center">
                            <span className="text-white font-bold text-2xl">R</span>
                        </div>
                    </div>
                    <h1 className="text-3xl font-bold text-gray-900">Transfer Receipt</h1>
                    <p className="text-gray-500 mt-1 font-mono">{txnId}</p>
                    <p className="text-gray-400 text-sm mt-1">{timestamp}</p>
                </div>
                <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4 bg-gray-50 p-6 rounded-xl">
                        <div><p className="text-xs text-gray-500 mb-1">Amount Sent</p><p className="font-bold text-lg">{sourceCur} {sourceAmt.toFixed(2)}</p></div>
                        <div><p className="text-xs text-gray-500 mb-1">Recipient Gets</p><p className="font-bold text-lg text-green-600">{targetCur} {targetAmt.toFixed(2)}</p></div>
                        <div><p className="text-xs text-gray-500 mb-1">Recipient</p><p className="font-medium">{recipientName}</p><p className="text-sm text-gray-500">{recipientBank}</p></div>
                        <div><p className="text-xs text-gray-500 mb-1">Exchange Rate</p><p className="font-medium">1 {sourceCur} = {Number(appliedRate).toFixed(4)} {targetCur}</p></div>
                        <div><p className="text-xs text-gray-500 mb-1">Status</p><p className="font-medium text-green-600">✓ Completed</p></div>
                        <div><p className="text-xs text-gray-500 mb-1">Gateway Ref</p><p className="font-mono text-sm">{gwRef}</p></div>
                    </div>
                    <div className="border-t pt-4 space-y-1 text-sm text-gray-600">
                        <div className="flex justify-between"><span>Transfer fee (1%)</span><span>{sourceCur} {transferFee.toFixed(2)}</span></div>
                        <div className="flex justify-between"><span>Service fee</span><span>{sourceCur} {serviceFee.toFixed(2)}</span></div>
                        <div className="flex justify-between"><span>GST (18%)</span><span>{sourceCur} {taxAmount.toFixed(2)}</span></div>
                        <div className="flex justify-between font-bold text-base border-t pt-2 mt-2">
                            <span>Total Paid</span><span>{sourceCur} {totalPayable.toFixed(2)}</span>
                        </div>
                    </div>
                </div>
                <div className="mt-10 text-center text-gray-400 text-sm border-t pt-6">
                    <p>Thank you for using Remnika! · help@remnika.com</p>
                </div>
            </div>

            {/* ── Screen UI ────────────────────────────────────────────────── */}
            <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ type: 'spring', stiffness: 150, damping: 20 }}
                className="w-full max-w-md print:hidden"
            >
                <Card className="overflow-hidden border-0 shadow-2xl shadow-[#c00101]/10 rounded-3xl">
                    {/* Success Header */}
                    <div className="bg-gradient-to-br from-[#c00101] to-[#8f0101] p-8 text-center text-white">
                        <motion.div
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            transition={{ delay: 0.3, type: 'spring', stiffness: 200 }}
                            className="mx-auto mb-4 flex h-24 w-24 items-center justify-center rounded-full bg-white/20"
                        >
                            <CheckCircle2 className="h-14 w-14 text-white" />
                        </motion.div>
                        <h1 className="text-2xl font-bold">Transfer Successful!</h1>
                        <p className="mt-1 text-white/80">
                            {sourceCur} {sourceAmt.toFixed(2)} sent to {recipientName}
                        </p>
                    </div>

                    <CardContent className="p-6 space-y-4">
                        {/* TXN ID — copyable */}
                        <motion.div
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.4 }}
                            className="flex items-center justify-between rounded-xl bg-gray-50 p-4 dark:bg-gray-800"
                        >
                            <div>
                                <p className="text-xs text-gray-500 dark:text-gray-400">Transaction ID</p>
                                <p className="font-mono font-bold text-gray-900 dark:text-white tracking-wider">{txnId}</p>
                            </div>
                            <motion.button
                                whileHover={{ scale: 1.1 }}
                                whileTap={{ scale: 0.9 }}
                                onClick={copyTxnId}
                                className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#c00101]/10 hover:bg-[#c00101]/20 transition-colors"
                            >
                                <Copy className="h-4 w-4 text-[#c00101]" />
                            </motion.button>
                        </motion.div>

                        {/* Fee Breakdown */}
                        <motion.div
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.5 }}
                            className="space-y-2 rounded-xl border border-gray-100 p-4 dark:border-gray-800"
                        >
                            <div className="flex justify-between text-sm">
                                <span className="text-gray-500">You sent</span>
                                <span className="font-semibold">{sourceCur} {sourceAmt.toFixed(2)}</span>
                            </div>
                            <div className="flex justify-between text-sm">
                                <span className="text-gray-500">Exchange rate applied</span>
                                <span className="font-semibold">1 {sourceCur} = {Number(appliedRate).toFixed(4)} {targetCur}</span>
                            </div>
                            <div className="flex justify-between text-sm">
                                <span className="text-gray-500">Transfer fee</span>
                                <span className="font-semibold">{sourceCur} {transferFee.toFixed(2)}</span>
                            </div>
                            <div className="flex justify-between text-sm">
                                <span className="text-gray-500">Service fee</span>
                                <span className="font-semibold">{sourceCur} {serviceFee.toFixed(2)}</span>
                            </div>
                            {taxAmount > 0 && (
                                <div className="flex justify-between text-sm">
                                    <span className="text-gray-500">GST (18%)</span>
                                    <span className="font-semibold">{sourceCur} {taxAmount.toFixed(2)}</span>
                                </div>
                            )}
                            <div className="border-t border-dashed border-gray-200 pt-2 dark:border-gray-700">
                                <div className="flex justify-between font-bold">
                                    <span>Total paid</span>
                                    <span>{sourceCur} {totalPayable.toFixed(2)}</span>
                                </div>
                            </div>
                            <div className="flex justify-between text-sm rounded-lg bg-green-50 p-2 dark:bg-green-950/20">
                                <span className="text-green-700 dark:text-green-400 font-medium">Recipient gets</span>
                                <span className="font-bold text-green-700 dark:text-green-400">{targetCur} {targetAmt.toFixed(2)}</span>
                            </div>
                        </motion.div>

                        {/* Gateway Reference */}
                        {gwRef && gwRef !== '—' && (
                            <div className="rounded-xl bg-gray-50 px-4 py-3 dark:bg-gray-800">
                                <p className="text-xs text-gray-500 dark:text-gray-400">Gateway Reference</p>
                                <p className="font-mono text-sm text-gray-700 dark:text-gray-300">{gwRef}</p>
                            </div>
                        )}

                        {/* Timestamp */}
                        <div className="text-center">
                            <Badge variant="secondary" className="gap-1.5 px-3 py-1.5 text-xs">
                                <CheckCircle2 className="h-3 w-3 text-green-600" />
                                Completed · {timestamp}
                            </Badge>
                        </div>

                        {/* Actions */}
                        <div className="flex flex-col gap-5 pt-6 mt-4 border-t border-gray-100 dark:border-gray-800">
                            <Link href="/transactions" onClick={reset} className="block w-full">
                                <Button variant="outline" className="w-full gap-2 rounded-xl border-2 border-[#c00101]/20 py-6 hover:bg-[#c00101]/5 text-base shadow-sm">
                                    <ArrowRight className="h-5 w-5 text-[#c00101]" />
                                    View Transaction History
                                </Button>
                            </Link>
                            <Link href="/dashboard" onClick={reset} className="block w-full">
                                <Button className="w-full bg-gradient-to-r from-[#c00101] to-[#8f0101] py-6 text-base font-semibold rounded-xl shadow-xl shadow-[#c00101]/20 hover:shadow-[#c00101]/40 transition-shadow">
                                    <Home className="mr-2 h-5 w-5" />
                                    Return to Dashboard
                                </Button>
                            </Link>
                            <Button variant="ghost" className="w-full gap-2 py-6 text-base text-gray-500 hover:text-gray-900 hover:bg-gray-100/50 dark:text-gray-400 dark:hover:bg-gray-800/50 rounded-xl" onClick={() => window.print()}>
                                <FileText className="h-5 w-5" />
                                Download Receipt
                            </Button>
                        </div>
                    </CardContent>
                </Card>
            </motion.div>
        </div>
    )
}
