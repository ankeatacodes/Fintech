'use client'

import Link from 'next/link'
import { motion } from 'framer-motion'
import { ArrowLeft, TrendingUp, Clock, CheckCircle2, XCircle, Search, Filter } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useState } from 'react'
import { useTransferHistory } from '@/hooks/use-transfers'

export default function TransactionsPage() {
    const { data: transfers, isLoading, error } = useTransferHistory()
    const [search, setSearch] = useState('')
    const [statusFilter, setStatusFilter] = useState<string>('ALL')

    const filtered = (transfers || []).filter(tx => {
        const matchesSearch =
            tx.transactionId?.toLowerCase().includes(search.toLowerCase()) ||
            tx.recipientName?.toLowerCase().includes(search.toLowerCase()) ||
            tx.recipientBank?.toLowerCase().includes(search.toLowerCase())
        const matchesStatus = statusFilter === 'ALL' || tx.status === statusFilter
        return matchesSearch && matchesStatus
    })

    const getStatusColor = (status: string) => {
        switch (status?.toUpperCase()) {
            case 'COMPLETED': return 'bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-400'
            case 'PENDING':
            case 'PROCESSING': return 'bg-yellow-100 text-yellow-700 dark:bg-yellow-950 dark:text-yellow-400'
            case 'FAILED': return 'bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-400'
            default: return 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400'
        }
    }

    const getStatusIcon = (status: string) => {
        switch (status?.toUpperCase()) {
            case 'COMPLETED': return <CheckCircle2 className="h-4 w-4" />
            case 'PROCESSING':
            case 'PENDING': return <Clock className="h-4 w-4 animate-spin" />
            case 'FAILED': return <XCircle className="h-4 w-4" />
            default: return null
        }
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-red-50 via-white to-rose-50 dark:from-gray-950 dark:via-gray-900 dark:to-red-950">
            <div className="pointer-events-none fixed inset-0 overflow-hidden">
                <motion.div
                    className="absolute -top-40 -right-40 h-96 w-96 rounded-full bg-gradient-to-br from-red-400/20 to-orange-400/20 blur-3xl"
                    animate={{ scale: [1, 1.2, 1], rotate: [0, 90, 0] }}
                    transition={{ duration: 20, repeat: Infinity }}
                />
            </div>

            {/* Header */}
            <header className="relative border-b border-gray-200/50 bg-white/80 shadow-sm backdrop-blur-xl dark:border-gray-800/50 dark:bg-gray-900/80">
                <div className="container mx-auto px-4">
                    <div className="grid h-20 grid-cols-[auto_1fr_auto] items-center gap-4">
                        <Link href="/dashboard">
                            <Button variant="ghost" size="sm" className="pl-2 pr-2 sm:pl-4 sm:pr-4">
                                <ArrowLeft className="h-5 w-5 sm:mr-2" />
                                <span className="hidden sm:inline">Dashboard</span>
                            </Button>
                        </Link>
                        <h1 className="text-center text-xl font-bold bg-gradient-to-r from-[#c00101] to-[#8f0101] bg-clip-text text-transparent sm:text-2xl">
                            Transactions
                        </h1>
                        <div className="w-10 sm:w-24" />
                    </div>
                </div>
            </header>

            <main className="container relative mx-auto px-4 py-8">
                <div className="mx-auto max-w-4xl space-y-6">

                    {/* Filters */}
                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                        className="flex flex-col gap-3 sm:flex-row">
                        <div className="relative flex-1">
                            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                            <Input
                                placeholder="Search by TXN ID, recipient..."
                                className="pl-10 rounded-xl border-gray-200 dark:border-gray-700"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                            />
                        </div>
                        <div className="flex gap-2">
                            {['ALL', 'COMPLETED', 'PROCESSING', 'FAILED'].map(s => (
                                <Button
                                    key={s}
                                    variant={statusFilter === s ? 'default' : 'outline'}
                                    size="sm"
                                    onClick={() => setStatusFilter(s)}
                                    className={`rounded-xl text-xs ${statusFilter === s
                                        ? 'bg-gradient-to-r from-[#c00101] to-[#8f0101] text-white border-0'
                                        : 'border-gray-200 dark:border-gray-700'}`}
                                >
                                    {s === 'ALL' ? 'All' : s.charAt(0) + s.slice(1).toLowerCase()}
                                </Button>
                            ))}
                        </div>
                    </motion.div>

                    {/* Transaction List */}
                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
                        <Card className="overflow-hidden border-0 shadow-2xl rounded-2xl">
                            <CardHeader className="border-b border-gray-200 bg-gradient-to-br from-[#c00101] to-[#8f0101] p-6 text-white dark:border-gray-800">
                                <CardTitle className="flex items-center justify-between text-xl">
                                    <span className="flex items-center gap-2">
                                        Transaction History
                                    </span>
                                    <Badge className="bg-white/20 text-white text-xs">
                                        {filtered.length} {filtered.length === 1 ? 'transfer' : 'transfers'}
                                    </Badge>
                                </CardTitle>
                                <p className="text-white/80 text-sm">All your money transfers</p>
                            </CardHeader>
                            <CardContent className="p-0">
                                {isLoading ? (
                                    // Loading skeleton
                                    <div className="divide-y divide-gray-100 dark:divide-gray-800">
                                        {[...Array(3)].map((_, i) => (
                                            <div key={i} className="flex items-center gap-4 p-6 animate-pulse">
                                                <div className="h-14 w-14 shrink-0 rounded-xl bg-gray-200 dark:bg-gray-700" />
                                                <div className="flex-1 space-y-2">
                                                    <div className="h-4 bg-gray-200 rounded w-1/3 dark:bg-gray-700" />
                                                    <div className="h-3 bg-gray-100 rounded w-1/4 dark:bg-gray-800" />
                                                </div>
                                                <div className="space-y-2 text-right">
                                                    <div className="h-4 bg-gray-200 rounded w-24 dark:bg-gray-700" />
                                                    <div className="h-6 bg-gray-100 rounded-full w-20 dark:bg-gray-800" />
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                ) : error ? (
                                    <div className="flex flex-col items-center justify-center py-16 text-gray-500">
                                        <XCircle className="h-12 w-12 mb-3 text-red-400" />
                                        <p className="font-medium">Failed to load transactions</p>
                                        <p className="text-sm mt-1">Please refresh the page</p>
                                    </div>
                                ) : filtered.length === 0 ? (
                                    <div className="flex flex-col items-center justify-center py-16 text-gray-500">
                                        <TrendingUp className="h-12 w-12 mb-3 text-gray-300" />
                                        <p className="font-medium">No transactions found</p>
                                        <p className="text-sm mt-1 mb-6">
                                            {search || statusFilter !== 'ALL' ? 'Try adjusting your filters' : "You haven't made any transfers yet"}
                                        </p>
                                        {!search && statusFilter === 'ALL' && (
                                            <Link href="/send-money">
                                                <Button className="bg-gradient-to-r from-[#c00101] to-[#8f0101] rounded-xl">
                                                    Send Money Now
                                                </Button>
                                            </Link>
                                        )}
                                    </div>
                                ) : (
                                    <div className="divide-y divide-gray-100 dark:divide-gray-800">
                                        {filtered.map((tx, index) => (
                                            <motion.div
                                                key={tx.transactionId}
                                                initial={{ opacity: 0, x: -20 }}
                                                animate={{ opacity: 1, x: 0 }}
                                                transition={{ delay: index * 0.05 }}
                                            >
                                                <Link
                                                    href={`/transactions/${tx.transactionId}`}
                                                    className="block p-5 transition-colors hover:bg-gray-50 dark:hover:bg-gray-900/50"
                                                >
                                                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                                                        <div className="flex items-center gap-4">
                                                            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-red-100 to-rose-100 dark:from-red-950 dark:to-rose-950">
                                                                <span className="text-xl font-bold text-[#c00101] dark:text-red-400">
                                                                    {tx.recipientName?.charAt(0)?.toUpperCase() || '?'}
                                                                </span>
                                                            </div>
                                                            <div>
                                                                <p className="font-semibold text-gray-900 dark:text-white">
                                                                    {tx.recipientName}
                                                                </p>
                                                                <p className="text-xs font-mono text-gray-500 dark:text-gray-400">
                                                                    {tx.transactionId}
                                                                </p>
                                                                <p className="mt-1 text-xs text-gray-400 flex items-center gap-1">
                                                                    <Clock className="h-3 w-3" />
                                                                    {tx.createdAt ? new Date(tx.createdAt).toLocaleString() : '—'}
                                                                </p>
                                                            </div>
                                                        </div>
                                                        <div className="text-left sm:text-right">
                                                            <p className="font-bold text-gray-900 dark:text-white">
                                                                {tx.sourceCurrency} {Number(tx.sourceAmount).toFixed(2)}
                                                            </p>
                                                            <p className="text-sm text-gray-500 dark:text-gray-400">
                                                                → {tx.targetCurrency} {Number(tx.targetAmount).toFixed(2)}
                                                            </p>
                                                            <Badge className={`mt-2 ${getStatusColor(tx.status)}`}>
                                                                <span className="flex items-center gap-1">
                                                                    {getStatusIcon(tx.status)}
                                                                    {tx.status}
                                                                </span>
                                                            </Badge>
                                                        </div>
                                                    </div>
                                                </Link>
                                            </motion.div>
                                        ))}
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </motion.div>
                </div>
            </main>
        </div>
    )
}
