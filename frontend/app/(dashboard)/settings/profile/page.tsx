
'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { ArrowLeft, Camera, User, Mail, Phone, MapPin, ShieldCheck, AlertCircle, Loader2 } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { useProfile, useUpdateProfile } from '@/hooks/use-profile'
import { toast } from 'sonner'

export default function ProfilePage() {
    const { data: profile, isLoading, isError } = useProfile()
    const updateProfile = useUpdateProfile()
    const [isSaving, setIsSaving] = useState(false)

    // Editable fields — initialised from fetched profile
    const [fullName, setFullName] = useState('')
    const [email, setEmail] = useState('')
    const [phone, setPhone] = useState('')
    const [country, setCountry] = useState('')

    // Sync form once profile loads
    useEffect(() => {
        if (profile) {
            setFullName(profile.fullName || '')
            setEmail(profile.email || '')
            setPhone(profile.phoneNumber || '')
            setCountry(profile.country || '')
        }
    }, [profile])

    const initials = fullName
        ? fullName.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2)
        : '?'

    const handleSave = async () => {
        setIsSaving(true)
        try {
            await updateProfile.mutateAsync({ fullName, email, phoneNumber: phone, country })
            toast.success('Profile saved successfully')
        } catch {
            toast.error('Failed to save profile. Please try again.')
        } finally {
            setIsSaving(false)
        }
    }

    if (isLoading) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-gray-50 dark:bg-gray-950">
                <Loader2 className="h-8 w-8 animate-spin text-[#c00101]" />
            </div>
        )
    }

    if (isError || !profile) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-gray-50 dark:bg-gray-950">
                <div className="text-center">
                    <AlertCircle className="mx-auto mb-4 h-12 w-12 text-red-500" />
                    <p className="text-lg font-semibold text-gray-900 dark:text-white">Could not load profile</p>
                    <p className="mt-1 text-sm text-gray-500">Please check your connection and try again.</p>
                </div>
            </div>
        )
    }

    const verificationLabel =
        profile.kycStatus === 'APPROVED' ? 'KYC Verified'
            : profile.isVerified ? 'Email Verified'
                : 'Unverified'

    const verificationColor =
        profile.kycStatus === 'APPROVED'
            ? 'border-green-200 bg-green-50 text-green-700 dark:border-green-900 dark:bg-green-900/30 dark:text-green-400'
            : profile.isVerified
                ? 'border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-900 dark:bg-blue-900/30 dark:text-blue-400'
                : 'border-yellow-200 bg-yellow-50 text-yellow-700 dark:border-yellow-900 dark:bg-yellow-900/30 dark:text-yellow-400'

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
            <header className="border-b border-gray-200 bg-white px-4 py-4 dark:border-gray-800 dark:bg-gray-900">
                <div className="container mx-auto max-w-2xl flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <Link href="/settings">
                            <Button variant="ghost" size="icon" className="-ml-2">
                                <ArrowLeft className="h-5 w-5" />
                            </Button>
                        </Link>
                        <h1 className="text-xl font-bold">Profile Details</h1>
                    </div>
                </div>
            </header>

            <main className="container mx-auto max-w-2xl px-4 py-8 space-y-6">
                {/* Avatar Section */}
                <div className="flex flex-col items-center gap-4">
                    <div className="relative">
                        <div className="h-24 w-24 rounded-full bg-gradient-to-br from-red-100 to-rose-100 flex items-center justify-center text-3xl font-bold text-[#c00101] dark:from-red-900 dark:to-rose-900 dark:text-red-300">
                            {initials}
                        </div>
                        <button className="absolute bottom-0 right-0 rounded-full bg-[#c00101] p-2 text-white shadow-lg hover:bg-[#a00101]">
                            <Camera className="h-4 w-4" />
                        </button>
                    </div>
                    <div className="text-center">
                        <h2 className="text-xl font-bold">{profile.fullName}</h2>
                        <div className="flex items-center justify-center gap-2 mt-1">
                            <Badge variant="outline" className={verificationColor}>
                                <ShieldCheck className="mr-1 h-3 w-3" />
                                {verificationLabel}
                            </Badge>
                        </div>
                    </div>
                </div>

                {/* Personal Info Form */}
                <Card>
                    <CardHeader>
                        <CardTitle>Personal Information</CardTitle>
                        <CardDescription>Your account details from registration.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="grid gap-2">
                            <Label htmlFor="name">Full Name</Label>
                            <div className="relative">
                                <User className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                                <Input
                                    id="name"
                                    value={fullName}
                                    onChange={(e) => setFullName(e.target.value)}
                                    className="pl-9"
                                />
                            </div>
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="email">Email Address</Label>
                            <div className="relative">
                                <Mail className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                                <Input
                                    id="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="pl-9"
                                />
                            </div>
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="phone">Phone Number</Label>
                            <div className="relative">
                                <Phone className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                                <Input
                                    id="phone"
                                    value={phone}
                                    onChange={(e) => setPhone(e.target.value)}
                                    className="pl-9"
                                />
                            </div>
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="country">Country</Label>
                            <div className="relative">
                                <MapPin className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                                <Input
                                    id="country"
                                    value={country}
                                    onChange={(e) => setCountry(e.target.value)}
                                    className="pl-9"
                                />
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Account Status */}
                <Card>
                    <CardHeader>
                        <CardTitle>Account Status</CardTitle>
                        <CardDescription>Your verification and KYC status.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-3">
                        <div className="flex items-center justify-between py-2 border-b border-gray-100 dark:border-gray-800">
                            <span className="text-sm text-gray-500">Email Verified</span>
                            <Badge variant={profile.isVerified ? 'default' : 'secondary'} className={profile.isVerified ? 'bg-green-600' : ''}>
                                {profile.isVerified ? 'Yes' : 'No'}
                            </Badge>
                        </div>
                        <div className="flex items-center justify-between py-2 border-b border-gray-100 dark:border-gray-800">
                            <span className="text-sm text-gray-500">KYC Status</span>
                            <Badge variant="outline" className={profile.kycStatus === 'APPROVED' ? 'border-green-500 text-green-700 dark:text-green-400' : 'border-yellow-500 text-yellow-700 dark:text-yellow-400'}>
                                {profile.kycStatus || 'NOT STARTED'}
                            </Badge>
                        </div>
                        <div className="flex items-center justify-between py-2">
                            <span className="text-sm text-gray-500">Country</span>
                            <span className="text-sm font-medium text-gray-900 dark:text-white">{profile.country || '—'}</span>
                        </div>

                        {profile.kycStatus !== 'APPROVED' && (
                            <div className="mt-4 rounded-lg bg-blue-50 p-4 text-sm text-blue-700 dark:bg-blue-900/20 dark:text-blue-300">
                                <div className="flex gap-2">
                                    <AlertCircle className="h-5 w-5 shrink-0" />
                                    <p>Complete <Link href="/kyc" className="font-bold underline">KYC Verification</Link> to unlock higher transfer limits and full account features.</p>
                                </div>
                            </div>
                        )}
                    </CardContent>
                </Card>

                <div className="flex gap-4 pt-4">
                    <Button variant="outline" className="w-full" onClick={() => window.history.back()}>Cancel</Button>
                    <Button className="w-full bg-[#c00101] hover:bg-[#a00101]" onClick={handleSave} disabled={isSaving}>
                        {isSaving ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Saving...</> : 'Save Changes'}
                    </Button>
                </div>
            </main>
        </div>
    )
}
