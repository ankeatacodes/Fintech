'use client'

import { useParams } from 'next/navigation'
import Link from 'next/link'
import { motion } from 'framer-motion'
import {
    ArrowLeft, CheckCircle2, Clock, XCircle, Copy, FileText,
    Building2, Globe, Shield, TrendingDown
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { useTransferDetail } from '@/hooks/use-transfers'
import { useToast } from '@/components/ui/use-toast'

export default function TransactionDetailPage() {
    const params = useParams()
    const txnId = params?.id as string
    const { data: tx, isLoading, error } = useTransferDetail(txnId)
    const { toast } = useToast()

    const copyText = (text: string, label: string) => {
        navigator.clipboard.writeText(text)
        toast({ title: 'Copied!', description: `${label} copied to clipboard` })
    }

    const getStatusColor = (status: string) => {
        switch (status?.toUpperCase()) {
            case 'COMPLETED': return 'bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-400'
            case 'PROCESSING': return 'bg-yellow-100 text-yellow-700 dark:bg-yellow-950 dark:text-yellow-400'
            case 'FAILED': return 'bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-400'
            default: return 'bg-gray-100 text-gray-600'
        }
    }

    const getStatusIcon = (status: string) => {
        switch (status?.toUpperCase()) {
            case 'COMPLETED': return <CheckCircle2 className="h-5 w-5 text-green-600" />
            case 'PROCESSING': return <Clock className="h-5 w-5 text-yellow-500 animate-spin" />
            case 'FAILED': return <XCircle className="h-5 w-5 text-red-600" />
            default: return null
        }
    }

    if (isLoading) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-red-50 via-white to-rose-50 dark:from-gray-950 dark:via-gray-900 dark:to-red-950">
                <div className="flex items-center justify-center pt-40">
                    <div className="h-12 w-12 animate-spin rounded-full border-4 border-[#c00101] border-t-transparent" />
                </div>
            </div>
        )
    }

    if (error || !tx) {
        return (
            <div className="flex min-h-screen flex-col items-center justify-center gap-6 bg-gradient-to-br from-red-50 via-white to-rose-50 dark:from-gray-950 dark:via-gray-900 dark:to-red-950">
                <XCircle className="h-16 w-16 text-red-400" />
                <p className="text-xl font-semibold text-gray-700 dark:text-gray-300">Transaction not found</p>
                <Link href="/transactions">
                    <Button className="bg-gradient-to-r from-[#c00101] to-[#8f0101] rounded-xl">
                        Back to Transactions
                    </Button>
                </Link>
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-red-50 via-white to-rose-50 dark:from-gray-950 dark:via-gray-900 dark:to-red-950">
            {/* Header */}
            <header className="border-b border-gray-200/50 bg-white/80 shadow-sm backdrop-blur-xl dark:border-gray-800/50 dark:bg-gray-900/80">
                <div className="container mx-auto px-4">
                    <div className="flex h-20 items-center justify-between">
                        <Link href="/transactions">
                            <Button variant="ghost" size="sm" className="gap-2">
                                <ArrowLeft className="h-4 w-4" />
                                <span className="hidden sm:inline">Transactions</span>
                            </Button>
                        </Link>
                        <h1 className="absolute left-1/2 -translate-x-1/2 text-xl font-bold bg-gradient-to-r from-[#c00101] to-[#8f0101] bg-clip-text text-transparent">
                            Transfer Details
                        </h1>
                        <Button variant="ghost" size="sm" onClick={() => window.print()} className="gap-2 text-gray-500">
                            <FileText className="h-4 w-4" />
                            <span className="hidden sm:inline">Receipt</span>
                        </Button>
                    </div>
                </div>
            </header>

            <main className="container mx-auto px-4 py-8">
                <div className="mx-auto max-w-2xl space-y-6">

                    {/* Status Card */}
                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
                        <Card className={`overflow-hidden border-0 shadow-2xl rounded-2xl`}>
                            <div className="bg-gradient-to-br from-[#c00101] to-[#8f0101] p-6 text-white">
                                <div className="flex items-start justify-between">
                                    <div>
                                        <p className="text-sm text-white/70 mb-1">Transaction ID</p>
                                        <button
                                            onClick={() => copyText(tx.transactionId, 'Transaction ID')}
                                            className="flex items-center gap-2 group"
                                        >
                                            <span className="font-mono text-2xl font-bold tracking-wider">{tx.transactionId}</span>
                                            <Copy className="h-4 w-4 text-white/60 group-hover:text-white transition-colors" />
                                        </button>
                                    </div>
                                    <Badge className={`${getStatusColor(tx.status)} border-0 font-semibold px-3 py-1.5`}>
                                        <span className="flex items-center gap-1.5">
                                            {getStatusIcon(tx.status)}
                                            {tx.status}
                                        </span>
                                    </Badge>
                                </div>
                                <div className="mt-4 flex items-end justify-between">
                                    <div>
                                        <p className="text-xs text-white/70">Amount Sent</p>
                                        <p className="text-3xl font-bold">{tx.sourceCurrency} {Number(tx.sourceAmount).toFixed(2)}</p>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-xs text-white/70">Recipient Gets</p>
                                        <p className="text-2xl font-bold text-white/90">{tx.targetCurrency} {Number(tx.targetAmount).toFixed(2)}</p>
                                    </div>
                                </div>
                            </div>
                        </Card>
                    </motion.div>

                    {/* Recipient Card */}
                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
                        <Card className="border-0 shadow-lg rounded-2xl">
                            <CardHeader className="pb-2">
                                <CardTitle className="flex items-center gap-2 text-base text-gray-700 dark:text-gray-300">
                                    <Building2 className="h-4 w-4" /> Recipient Details
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-3">
                                <div className="flex items-center gap-4">
                                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-red-100 to-rose-100 dark:from-red-950 dark:to-rose-950">
                                        <span className="text-lg font-bold text-[#c00101]">{tx.recipientName?.charAt(0)}</span>
                                    </div>
                                    <div>
                                        <p className="font-bold text-gray-900 dark:text-white">{tx.recipientName}</p>
                                        <p className="text-sm text-gray-500">{tx.recipientBank}</p>
                                        <p className="text-sm text-gray-400">{tx.recipientAccountMasked} · {tx.recipientCountry}</p>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </motion.div>

                    {/* Exchange Rate (4.2) */}
                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
                        <Card className="border-0 shadow-lg rounded-2xl">
                            <CardHeader className="pb-2">
                                <CardTitle className="flex items-center gap-2 text-base text-gray-700 dark:text-gray-300">
                                    <TrendingDown className="h-4 w-4" /> Exchange Rate (4.2)
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-3">
                                <div className="grid grid-cols-2 gap-3">
                                    <div className="rounded-xl bg-gray-50 p-3 dark:bg-gray-800">
                                        <p className="text-xs text-gray-500">Mid-market rate</p>
                                        <p className="font-bold text-gray-900 dark:text-white">
                                            1 {tx.sourceCurrency} = {Number(tx.midMarketRate).toFixed(6)} {tx.targetCurrency}
                                        </p>
                                    </div>
                                    <div className="rounded-xl bg-gray-50 p-3 dark:bg-gray-800">
                                        <p className="text-xs text-gray-500">Applied rate (after markup)</p>
                                        <p className="font-bold text-gray-900 dark:text-white">
                                            1 {tx.sourceCurrency} = {Number(tx.appliedRate).toFixed(6)} {tx.targetCurrency}
                                        </p>
                                    </div>
                                </div>
                                <p className="text-xs text-gray-400 text-center">
                                    Markup: {(Number(tx.markupRate) * 100).toFixed(1)}% applied to protect against market fluctuations
                                </p>
                            </CardContent>
                        </Card>
                    </motion.div>

                    {/* Fee Breakdown (4.3) */}
                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
                        <Card className="border-0 shadow-lg rounded-2xl">
                            <CardHeader className="pb-2">
                                <CardTitle className="flex items-center gap-2 text-base text-gray-700 dark:text-gray-300">
                                    <Shield className="h-4 w-4" /> Fee Breakdown (4.3)
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-2">
                                {[
                                    { label: 'Transfer amount', value: Number(tx.sourceAmount).toFixed(2), color: '' },
                                    { label: 'Transfer fee (1%)', value: Number(tx.transferFee).toFixed(4), color: 'text-red-500' },
                                    { label: 'Service fee (flat)', value: Number(tx.serviceFee).toFixed(2), color: 'text-red-500' },
                                    { label: 'GST — 18% on service fee', value: Number(tx.taxAmount).toFixed(4), color: 'text-red-500' },
                                ].map(row => (
                                    <div key={row.label} className="flex justify-between text-sm">
                                        <span className="text-gray-500">{row.label}</span>
                                        <span className={`font-medium ${row.color || 'text-gray-900 dark:text-white'}`}>
                                            {tx.sourceCurrency} {row.value}
                                        </span>
                                    </div>
                                ))}
                                <div className="border-t-2 border-dashed border-gray-200 pt-3 dark:border-gray-700">
                                    <div className="flex justify-between font-bold">
                                        <span>Total Paid</span>
                                        <span>{tx.sourceCurrency} {Number(tx.totalPayable).toFixed(2)}</span>
                                    </div>
                                </div>
                                <div className="flex justify-between text-sm text-green-600 dark:text-green-400 font-semibold bg-green-50 dark:bg-green-950/20 p-2 rounded-lg">
                                    <span>Recipient received</span>
                                    <span>{tx.targetCurrency} {Number(tx.targetAmount).toFixed(2)}</span>
                                </div>
                            </CardContent>
                        </Card>
                    </motion.div>

                    {/* Gateway & Timestamps */}
                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}>
                        <Card className="border-0 shadow-lg rounded-2xl">
                            <CardHeader className="pb-2">
                                <CardTitle className="flex items-center gap-2 text-base text-gray-700 dark:text-gray-300">
                                    <Globe className="h-4 w-4" /> Transfer Timeline
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-3">
                                <div className="grid grid-cols-2 gap-3">
                                    <div className="rounded-xl bg-gray-50 p-3 dark:bg-gray-800">
                                        <p className="text-xs text-gray-500">Created At</p>
                                        <p className="text-sm font-medium text-gray-900 dark:text-white">
                                            {tx.createdAt ? new Date(tx.createdAt).toLocaleString() : '—'}
                                        </p>
                                    </div>
                                    <div className="rounded-xl bg-gray-50 p-3 dark:bg-gray-800">
                                        <p className="text-xs text-gray-500">Settled At</p>
                                        <p className="text-sm font-medium text-gray-900 dark:text-white">
                                            {tx.settledAt ? new Date(tx.settledAt).toLocaleString() : '—'}
                                        </p>
                                    </div>
                                </div>
                                <button
                                    onClick={() => copyText(tx.gatewayReference, 'Gateway Reference')}
                                    className="w-full flex items-center justify-between rounded-xl border border-gray-200 p-3 text-left hover:bg-gray-50 dark:border-gray-700 dark:hover:bg-gray-800 transition-colors group"
                                >
                                    <div>
                                        <p className="text-xs text-gray-500">Gateway Reference</p>
                                        <p className="font-mono text-sm text-gray-700 dark:text-gray-300">{tx.gatewayReference || '—'}</p>
                                    </div>
                                    <Copy className="h-4 w-4 text-gray-400 group-hover:text-gray-700 dark:group-hover:text-gray-300 transition-colors" />
                                </button>
                            </CardContent>
                        </Card>
                    </motion.div>
                </div>
            </main>
        </div>
    )
}
