
'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { ArrowLeft, User, Building, MapPin, Save, Zap, Building2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { CountrySelector, COUNTRIES } from '@/components/ui/country-selector'
import { useCreateRecipient } from '@/hooks/use-recipients'

export default function AddRecipientPage() {
    const router = useRouter()
    const createRecipientMutation = useCreateRecipient()
    const [country, setCountry] = useState(COUNTRIES[0])

    // Form States
    const [fullName, setFullName] = useState('')
    const [bankName, setBankName] = useState('')
    const [accountNumber, setAccountNumber] = useState('')
    const [newRecipientPhone, setNewRecipientPhone] = useState('')
    const [newRecipientUpi, setNewRecipientUpi] = useState('')
    const [deliveryMethod, setDeliveryMethod] = useState<'bank' | 'wallet'>('bank')

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()

        // Split name
        const names = fullName.trim().split(' ')
        const firstName = names[0]
        const lastName = names.slice(1).join(' ') || ''

        try {
            await createRecipientMutation.mutateAsync({
                firstName,
                lastName,
                country: country.name, // Ensure this matches backend expectation
                bankName: deliveryMethod === 'wallet' && country.name === 'Bangladesh' ? 'bKash' : bankName,
                accountNumber,
                phoneNumber: deliveryMethod === 'wallet' && country.name === 'Bangladesh' ? newRecipientPhone : '',
                upiId: deliveryMethod === 'wallet' && country.name === 'India' ? newRecipientUpi : '',
                currency: country.currency, // Use country's currency instead of default USD
            } as any) // Type assertion if needed for Omit mismatch

            // Success
            router.push('/recipients')
        } catch (error) {
            console.error("Failed to add recipient", error)
            // Error handling UI
        }
    }

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
            {/* Header */}
            <header className="border-b border-gray-200 bg-white px-4 py-4 dark:border-gray-800 dark:bg-gray-900">
                <div className="container mx-auto flex h-12 items-center justify-between">
                    <Link href="/recipients">
                        <Button variant="ghost" size="sm" className="gap-2">
                            <ArrowLeft className="h-4 w-4" />
                            Back
                        </Button>
                    </Link>
                    <h1 className="text-lg font-bold">Add New Recipient</h1>
                    <div className="w-16" />
                </div>
            </header>

            <main className="container mx-auto max-w-2xl px-4 py-8">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                >
                    <form onSubmit={handleSubmit}>
                        <Card className="overflow-hidden border-0 shadow-lg">
                            <CardHeader className="border-b border-gray-200 bg-gradient-to-br from-indigo-100 to-purple-100 p-6 dark:border-gray-800 dark:from-indigo-950 dark:to-purple-950">
                                <CardTitle className="flex items-center gap-2">
                                    <User className="h-5 w-5" />
                                    Recipient Details
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-6 p-6">
                                <div className="space-y-2">
                                    <Label>Full Name</Label>
                                    <Input
                                        placeholder="e.g. John Doe"
                                        required
                                        value={fullName}
                                        onChange={(e) => setFullName(e.target.value)}
                                    />
                                </div>

                                <div className="space-y-2">
                                    <Label>Country</Label>
                                    <CountrySelector selectedCountry={country} onSelect={setCountry} />
                                </div>

                                <div className="space-y-4">
                                    <Label>Delivery Method</Label>
                                    <div className="grid grid-cols-2 gap-3">
                                        <button
                                            type="button"
                                            onClick={() => setDeliveryMethod('bank')}
                                            className={`flex flex-col items-center justify-center gap-2 rounded-2xl border-2 p-3 text-center transition-all ${deliveryMethod === 'bank'
                                                ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-900/20'
                                                : 'border-gray-200 bg-white hover:border-indigo-300 dark:border-gray-700 dark:bg-gray-800'
                                                }`}
                                        >
                                            <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${deliveryMethod === 'bank' ? 'bg-gradient-to-br from-indigo-500 to-purple-600' : 'bg-gray-100 dark:bg-gray-700'
                                                }`}>
                                                <Building2 className={`h-5 w-5 ${deliveryMethod === 'bank' ? 'text-white' : 'text-gray-500'}`} />
                                            </div>
                                            <div>
                                                <p className={`text-xs font-semibold ${deliveryMethod === 'bank' ? 'text-indigo-600' : 'text-gray-900 dark:text-white'}`}>Bank Transfer</p>
                                            </div>
                                        </button>

                                        <button
                                            type="button"
                                            onClick={() => setDeliveryMethod('wallet')}
                                            className={`flex flex-col items-center justify-center gap-2 rounded-2xl border-2 p-3 text-center transition-all ${deliveryMethod === 'wallet'
                                                ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-900/20'
                                                : 'border-gray-200 bg-white hover:border-indigo-300 dark:border-gray-700 dark:bg-gray-800'
                                                }`}
                                        >
                                            <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${deliveryMethod === 'wallet' ? 'bg-gradient-to-br from-indigo-500 to-purple-600' : 'bg-gray-100 dark:bg-gray-700'
                                                }`}>
                                                <Zap className={`h-5 w-5 ${deliveryMethod === 'wallet' ? 'text-white' : 'text-gray-500'}`} />
                                            </div>
                                            <div>
                                                <p className={`text-xs font-semibold ${deliveryMethod === 'wallet' ? 'text-indigo-600' : 'text-gray-900 dark:text-white'}`}>Mobile Wallet</p>
                                            </div>
                                        </button>
                                    </div>
                                </div>

                                {deliveryMethod === 'wallet' ? (
                                    country.name === 'Bangladesh' ? (
                                        <div className="space-y-2 mt-4">
                                            <Label>bKash Phone Number</Label>
                                            <Input
                                                placeholder="e.g. +8801712345678"
                                                required
                                                value={newRecipientPhone}
                                                onChange={(e) => setNewRecipientPhone(e.target.value)}
                                            />
                                            <p className="text-xs text-muted-foreground">Mobile number linked to bKash.</p>
                                        </div>
                                    ) : country.name === 'India' ? (
                                        <div className="space-y-2 mt-4">
                                            <Label>UPI ID</Label>
                                            <Input
                                                placeholder="e.g. username@okhdfcbank"
                                                required
                                                value={newRecipientUpi}
                                                onChange={(e) => setNewRecipientUpi(e.target.value)}
                                            />
                                        </div>
                                    ) : (
                                        <div className="p-4 mt-4 text-sm text-center text-amber-600 bg-amber-50 rounded-lg dark:bg-amber-950/30 dark:text-amber-400">
                                            Mobile Wallet transfers are not currently supported for {country.name}. Please select Bank Transfer instead.
                                        </div>
                                    )
                                ) : (
                                    <>
                                        <div className="space-y-2 mt-4">
                                            <Label>Bank Name</Label>
                                            <div className="relative">
                                                <Building className="absolute left-3 top-3 h-4 w-4 text-gray-500" />
                                                <Input
                                                    className="pl-9"
                                                    placeholder="Select Bank"
                                                    required
                                                    value={bankName}
                                                    onChange={(e) => setBankName(e.target.value)}
                                                />
                                            </div>
                                        </div>
                                        <div className="space-y-2 mt-4">
                                            <Label>
                                                {['Ireland', 'Sweden', 'Denmark', 'Norway', 'Poland', 'Greece'].includes(country.name)
                                                    ? 'IBAN'
                                                    : 'Account Number'}
                                            </Label>
                                            <Input
                                                placeholder={
                                                    ['Ireland', 'Sweden', 'Denmark', 'Norway', 'Poland', 'Greece'].includes(country.name)
                                                        ? `e.g. ${country.code}29XXXX0000001234567890`
                                                        : country.name === 'USA' ? 'e.g. 123456789 (7–12 digits)'
                                                            : country.name === 'United Kingdom' ? 'e.g. 12345678 (8 digits)'
                                                                : 'Enter account number'
                                                }
                                                required
                                                value={accountNumber}
                                                onChange={(e) => setAccountNumber(e.target.value)}
                                            />
                                            <p className="text-xs text-muted-foreground">
                                                {['Ireland', 'Sweden', 'Denmark', 'Norway', 'Poland', 'Greece'].includes(country.name)
                                                    ? 'IBAN format: 2-letter country code + 2 check digits + bank identifier (spaces optional)'
                                                    : country.name === 'USA' ? 'Format: 7–12 digits'
                                                        : country.name === 'United Kingdom' ? 'Format: 8 digits (no spaces)'
                                                            : 'Enter local bank account number'}
                                            </p>
                                        </div>
                                    </>
                                )}

                                <div className="space-y-2 mt-6">
                                    <Label>Address (Optional)</Label>
                                    <div className="relative">
                                        <MapPin className="absolute left-3 top-3 h-4 w-4 text-gray-500" />
                                        <Input className="pl-9" placeholder="Recipient's address" />
                                    </div>
                                </div>

                                <div className="pt-4">
                                    <Button
                                        type="submit"
                                        className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 py-6 text-lg font-semibold hover:shadow-lg"
                                        disabled={
                                            createRecipientMutation.isPending ||
                                            !fullName ||
                                            (deliveryMethod === 'wallet' && country.name === 'Bangladesh' ? !newRecipientPhone :
                                                (deliveryMethod === 'wallet' && country.name === 'India' ? !newRecipientUpi :
                                                    (deliveryMethod === 'bank' ? (!bankName || !accountNumber) : false))) ||
                                            (deliveryMethod === 'wallet' && !['Bangladesh', 'India'].includes(country.name))
                                        }
                                    >
                                        {createRecipientMutation.isPending ? (
                                            <div className="h-6 w-6 animate-spin rounded-full border-2 border-white border-t-transparent" />
                                        ) : (
                                            <span className="flex items-center gap-2">
                                                <Save className="h-5 w-5" />
                                                Save Recipient
                                            </span>
                                        )}
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>
                    </form>
                </motion.div>
            </main>
        </div>
    )
}
