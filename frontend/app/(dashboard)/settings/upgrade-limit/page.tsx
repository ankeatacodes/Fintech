'use client'

import { useState, useRef } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { motion, AnimatePresence } from 'framer-motion'
import {
    ArrowLeft, Upload, FileText, CheckCircle2, AlertCircle,
    Shield, TrendingUp, Camera, CreditCard
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { useToast } from '@/components/ui/use-toast'
import { api } from '@/lib/api'
import { useQueryClient } from '@tanstack/react-query'

const DOC_TYPES = [
    {
        id: 'PASSPORT',
        label: 'Passport',
        icon: CreditCard,
        desc: 'Any valid passport (any country)',
    },
    {
        id: 'UTILITY_BILL',
        label: 'Utility Bill',
        icon: FileText,
        desc: 'Gas, electricity, or water bill (last 3 months)',
    },
]

export default function UpgradeLimitPage() {
    const router = useRouter()
    const queryClient = useQueryClient()
    const { toast } = useToast()
    const fileRef = useRef<HTMLInputElement>(null)

    const [selectedType, setSelectedType] = useState<string | null>(null)
    const [selectedFile, setSelectedFile] = useState<File | null>(null)
    const [preview, setPreview] = useState<string | null>(null)
    const [isUploading, setIsUploading] = useState(false)
    const [success, setSuccess] = useState(false)

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (!file) return
        setSelectedFile(file)
        const reader = new FileReader()
        reader.onloadend = () => setPreview(reader.result as string)
        reader.readAsDataURL(file)
    }

    const handleSubmit = async () => {
        if (!selectedType || !selectedFile) return
        setIsUploading(true)

        try {
            const formData = new FormData()
            formData.append('docType', selectedType)
            formData.append('file', selectedFile)

            await (api as any).post('/api/kyc/upload-limit-upgrade', formData, {
                headers: { 'Content-Type': 'multipart/form-data' },
            })

            setSuccess(true)
            // Invalidate limit cache so banner updates
            queryClient.invalidateQueries({ queryKey: ['daily-limit'] })

            toast({
                title: '✅ Limit Upgraded!',
                description: 'Your daily transfer limit has been upgraded to ₹5,00,000 / €10,000.',
            })

            setTimeout(() => router.push('/send-money'), 2500)
        } catch (err: any) {
            toast({
                title: 'Upload Failed',
                description: err.response?.data?.message || 'Something went wrong. Please try again.',
                variant: 'destructive',
            })
        } finally {
            setIsUploading(false)
        }
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-red-50 via-white to-rose-50 dark:from-gray-950 dark:via-gray-900 dark:to-red-950">
            {/* Header */}
            <motion.header
                className="border-b border-gray-200/50 bg-white/80 shadow-sm backdrop-blur-xl dark:border-gray-800/50 dark:bg-gray-900/80"
                initial={{ y: -50 }}
                animate={{ y: 0 }}
            >
                <div className="container mx-auto px-4">
                    <div className="flex h-20 items-center justify-between">
                        <Link href="/settings">
                            <Button variant="ghost" size="sm" className="gap-2">
                                <ArrowLeft className="h-4 w-4" />
                                <span className="hidden sm:inline">Settings</span>
                            </Button>
                        </Link>
                        <h1 className="absolute left-1/2 -translate-x-1/2 text-xl font-bold bg-gradient-to-r from-[#c00101] to-[#8f0101] bg-clip-text text-transparent">
                            Upgrade Transfer Limit
                        </h1>
                        <div className="w-16" />
                    </div>
                </div>
            </motion.header>

            <main className="container mx-auto px-4 py-8">
                <div className="mx-auto max-w-2xl space-y-6">

                    {/* Success State */}
                    <AnimatePresence>
                        {success && (
                            <motion.div
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                className="flex flex-col items-center justify-center py-20 text-center"
                            >
                                <motion.div
                                    initial={{ scale: 0 }}
                                    animate={{ scale: 1 }}
                                    transition={{ type: 'spring', stiffness: 200 }}
                                    className="mb-6 flex h-24 w-24 items-center justify-center rounded-full bg-green-100 dark:bg-green-950"
                                >
                                    <CheckCircle2 className="h-14 w-14 text-green-600" />
                                </motion.div>
                                <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Limit Upgraded!</h2>
                                <p className="mt-2 text-gray-600 dark:text-gray-400">
                                    Your daily transfer limit is now <strong>₹5,00,000 / €10,000</strong>.
                                </p>
                                <p className="text-sm text-gray-400 mt-1">Redirecting you to send money...</p>
                            </motion.div>
                        )}
                    </AnimatePresence>

                    {!success && (
                        <>
                            {/* Info Card */}
                            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
                                <Card className="border-0 shadow-xl rounded-2xl overflow-hidden">
                                    <div className="bg-gradient-to-br from-[#c00101] to-[#8f0101] p-6 text-white">
                                        <div className="flex items-center gap-3 mb-3">
                                            <TrendingUp className="h-6 w-6" />
                                            <h2 className="text-lg font-bold">Increase Your Daily Limit</h2>
                                        </div>
                                        <div className="grid grid-cols-2 gap-4">
                                            <div className="rounded-xl bg-white/10 p-3">
                                                <p className="text-xs text-white/70 mb-1">Current Limit</p>
                                                <p className="font-bold">₹85,000 / day</p>
                                            </div>
                                            <div className="rounded-xl bg-white/20 p-3">
                                                <p className="text-xs text-white/70 mb-1">After Upgrade</p>
                                                <p className="font-bold text-yellow-300">₹5,00,000 / day</p>
                                                <p className="text-xs text-white/70">or €10,000 / day</p>
                                            </div>
                                        </div>
                                    </div>
                                </Card>
                            </motion.div>

                            {/* Step 1 — Select Document Type */}
                            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
                                <Card className="border-0 shadow-lg rounded-2xl">
                                    <CardHeader>
                                        <CardTitle className="flex items-center gap-2 text-base">
                                            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#c00101] text-white text-sm font-bold">1</span>
                                            Choose Document Type
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent className="grid grid-cols-2 gap-3">
                                        {DOC_TYPES.map((doc) => (
                                            <motion.button
                                                key={doc.id}
                                                whileHover={{ scale: 1.02 }}
                                                whileTap={{ scale: 0.98 }}
                                                onClick={() => setSelectedType(doc.id)}
                                                className={`flex flex-col items-center gap-2 rounded-2xl border-2 p-4 text-center transition-all ${selectedType === doc.id
                                                    ? 'border-[#c00101] bg-red-50 dark:bg-red-950/20'
                                                    : 'border-gray-200 hover:border-red-200 dark:border-gray-700'
                                                    }`}
                                            >
                                                <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${selectedType === doc.id ? 'bg-[#c00101]' : 'bg-gray-100 dark:bg-gray-800'}`}>
                                                    <doc.icon className={`h-6 w-6 ${selectedType === doc.id ? 'text-white' : 'text-gray-500'}`} />
                                                </div>
                                                <p className={`font-semibold text-sm ${selectedType === doc.id ? 'text-[#c00101]' : 'text-gray-700 dark:text-gray-300'}`}>
                                                    {doc.label}
                                                </p>
                                                <p className="text-xs text-gray-500">{doc.desc}</p>
                                                {selectedType === doc.id && (
                                                    <Badge className="mt-1 bg-[#c00101] text-white text-xs">Selected</Badge>
                                                )}
                                            </motion.button>
                                        ))}
                                    </CardContent>
                                </Card>
                            </motion.div>

                            {/* Step 2 — Upload File */}
                            <AnimatePresence>
                                {selectedType && (
                                    <motion.div
                                        initial={{ opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0 }}
                                    >
                                        <Card className="border-0 shadow-lg rounded-2xl">
                                            <CardHeader>
                                                <CardTitle className="flex items-center gap-2 text-base">
                                                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#c00101] text-white text-sm font-bold">2</span>
                                                    Upload Document
                                                </CardTitle>
                                            </CardHeader>
                                            <CardContent className="space-y-4">
                                                {/* Drop Zone */}
                                                <motion.div
                                                    whileHover={{ scale: 1.01 }}
                                                    onClick={() => fileRef.current?.click()}
                                                    className="cursor-pointer rounded-2xl border-2 border-dashed border-gray-300 p-8 text-center transition-all hover:border-[#c00101] hover:bg-red-50 dark:border-gray-700 dark:hover:bg-red-950/10"
                                                >
                                                    {preview ? (
                                                        <div className="space-y-2">
                                                            <img src={preview} alt="Preview" className="mx-auto h-32 object-contain rounded-lg" />
                                                            <p className="text-sm text-green-600 font-medium">{selectedFile?.name}</p>
                                                            <p className="text-xs text-gray-400">Click to change file</p>
                                                        </div>
                                                    ) : (
                                                        <div className="space-y-3">
                                                            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-red-50 dark:bg-red-950/20">
                                                                <Camera className="h-8 w-8 text-[#c00101]" />
                                                            </div>
                                                            <div>
                                                                <p className="font-semibold text-gray-700 dark:text-gray-300">
                                                                    Click to upload {selectedType === 'PASSPORT' ? 'Passport photo' : 'Utility Bill'}
                                                                </p>
                                                                <p className="text-xs text-gray-400 mt-1">JPG, PNG or PDF · Max 10MB</p>
                                                            </div>
                                                        </div>
                                                    )}
                                                </motion.div>
                                                <input
                                                    ref={fileRef}
                                                    type="file"
                                                    accept="image/*,.pdf"
                                                    onChange={handleFileChange}
                                                    className="hidden"
                                                />

                                                <Alert className="border-blue-200 bg-blue-50 dark:border-blue-900 dark:bg-blue-950/20">
                                                    <Shield className="h-4 w-4 text-blue-600" />
                                                    <AlertDescription className="text-blue-700 dark:text-blue-400 text-xs">
                                                        Your document is encrypted and stored securely. It will only be used for identity verification.
                                                    </AlertDescription>
                                                </Alert>
                                            </CardContent>
                                        </Card>
                                    </motion.div>
                                )}
                            </AnimatePresence>

                            {/* Submit Button */}
                            <AnimatePresence>
                                {selectedFile && selectedType && (
                                    <motion.div
                                        initial={{ opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                    >
                                        <Button
                                            onClick={handleSubmit}
                                            disabled={isUploading}
                                            className="w-full gap-3 rounded-2xl bg-gradient-to-r from-[#c00101] to-[#8f0101] py-7 text-lg font-semibold shadow-2xl shadow-[#c00101]/40"
                                        >
                                            {isUploading ? (
                                                <>
                                                    <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" />
                                                    Uploading & Verifying...
                                                </>
                                            ) : (
                                                <>
                                                    <Upload className="h-5 w-5" />
                                                    Submit & Upgrade My Limit
                                                </>
                                            )}
                                        </Button>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </>
                    )}
                </div>
            </main>
        </div>
    )
}
