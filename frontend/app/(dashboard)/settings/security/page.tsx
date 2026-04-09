
'use client'

import { useState } from 'react'
import Link from 'next/link'
import { ArrowLeft, Lock, Smartphone, Shield, LogOut, Loader2, Monitor, AlertCircle, Eye, EyeOff } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { toast } from 'sonner'
import { useSessions, useRevokeSession, useRevokeOtherSessions, useChangePassword } from '@/hooks/use-sessions'
import { useProfile } from '@/hooks/use-profile'

function timeAgo(dateStr: string): string {
    const diff = Date.now() - new Date(dateStr).getTime()
    const mins = Math.floor(diff / 60000)
    if (mins < 2) return 'just now'
    if (mins < 60) return `${mins} minutes ago`
    const hrs = Math.floor(mins / 60)
    if (hrs < 24) return `${hrs} hour${hrs > 1 ? 's' : ''} ago`
    const days = Math.floor(hrs / 24)
    return `${days} day${days > 1 ? 's' : ''} ago`
}

export default function SecurityPage() {
    // ── sessions ──────────────────────────────────────────────────────────────
    const { data: sessions, isLoading: sessionsLoading } = useSessions()
    const revokeSession = useRevokeSession()
    const revokeOthers = useRevokeOtherSessions()

    // ── profile (for 2FA mask) ────────────────────────────────────────────────
    const { data: profile } = useProfile()

    // ── change password form ──────────────────────────────────────────────────
    const changePassword = useChangePassword()
    const [showPasswordForm, setShowPasswordForm] = useState(false)
    const [currentPassword, setCurrentPassword] = useState('')
    const [newPassword, setNewPassword] = useState('')
    const [confirmPassword, setConfirmPassword] = useState('')
    const [showCurrent, setShowCurrent] = useState(false)
    const [showNew, setShowNew] = useState(false)

    const handleChangePassword = async () => {
        if (newPassword !== confirmPassword) {
            toast.error('New passwords do not match')
            return
        }
        if (newPassword.length < 8) {
            toast.error('New password must be at least 8 characters')
            return
        }
        try {
            await changePassword.mutateAsync({ currentPassword, newPassword })
            toast.success('Password changed successfully')
            setShowPasswordForm(false)
            setCurrentPassword('')
            setNewPassword('')
            setConfirmPassword('')
        } catch (err: unknown) {
            toast.error(err instanceof Error ? err.message : 'Failed to change password')
        }
    }

    const handleRevokeSession = async (sessionId: string) => {
        try {
            await revokeSession.mutateAsync(sessionId)
            toast.success('Session signed out')
        } catch {
            toast.error('Failed to sign out session')
        }
    }

    const handleRevokeOthers = async () => {
        try {
            const result = await revokeOthers.mutateAsync()
            const count = result?.count ?? 0
            toast.success(count > 0 ? `Signed out ${count} other session(s)` : 'No other active sessions')
        } catch {
            toast.error('Failed to sign out other sessions')
        }
    }

    // mask phone — show last 4 digits: +91 ****5678
    const maskedPhone = profile?.phoneNumber
        ? profile.phoneNumber.slice(0, -4).replace(/\d/g, '*') + profile.phoneNumber.slice(-4)
        : null

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
            <header className="border-b border-gray-200 bg-white px-4 py-4 dark:border-gray-800 dark:bg-gray-900">
                <div className="container mx-auto max-w-2xl flex items-center gap-3">
                    <Link href="/settings">
                        <Button variant="ghost" size="icon" className="-ml-2">
                            <ArrowLeft className="h-5 w-5" />
                        </Button>
                    </Link>
                    <h1 className="text-xl font-bold">Security</h1>
                </div>
            </header>

            <main className="container mx-auto max-w-2xl px-4 py-8 space-y-6">

                {/* ── Authentication ───────────────────────────────────────── */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Lock className="h-5 w-5 text-[#c00101]" />
                            Authentication
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-6">

                        {/* Change Password */}
                        <div className="space-y-3">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="font-medium text-gray-900 dark:text-white">Change Password</p>
                                    <p className="text-sm text-gray-500">Update your account password</p>
                                </div>
                                <Button
                                    variant="outline"
                                    onClick={() => setShowPasswordForm(!showPasswordForm)}
                                >
                                    {showPasswordForm ? 'Cancel' : 'Update'}
                                </Button>
                            </div>

                            {showPasswordForm && (
                                <div className="space-y-3 rounded-lg border border-gray-200 bg-gray-50 p-4 dark:border-gray-700 dark:bg-gray-800/50">
                                    <div className="grid gap-1.5">
                                        <Label htmlFor="current-pwd">Current Password</Label>
                                        <div className="relative">
                                            <Input
                                                id="current-pwd"
                                                type={showCurrent ? 'text' : 'password'}
                                                value={currentPassword}
                                                onChange={(e) => setCurrentPassword(e.target.value)}
                                                className="pr-10"
                                            />
                                            <button
                                                type="button"
                                                className="absolute right-3 top-2.5 text-gray-400 hover:text-gray-600"
                                                onClick={() => setShowCurrent(!showCurrent)}
                                            >
                                                {showCurrent ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                                            </button>
                                        </div>
                                    </div>
                                    <div className="grid gap-1.5">
                                        <Label htmlFor="new-pwd">New Password</Label>
                                        <div className="relative">
                                            <Input
                                                id="new-pwd"
                                                type={showNew ? 'text' : 'password'}
                                                value={newPassword}
                                                onChange={(e) => setNewPassword(e.target.value)}
                                                className="pr-10"
                                            />
                                            <button
                                                type="button"
                                                className="absolute right-3 top-2.5 text-gray-400 hover:text-gray-600"
                                                onClick={() => setShowNew(!showNew)}
                                            >
                                                {showNew ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                                            </button>
                                        </div>
                                    </div>
                                    <div className="grid gap-1.5">
                                        <Label htmlFor="confirm-pwd">Confirm New Password</Label>
                                        <Input
                                            id="confirm-pwd"
                                            type="password"
                                            value={confirmPassword}
                                            onChange={(e) => setConfirmPassword(e.target.value)}
                                        />
                                    </div>
                                    <Button
                                        className="w-full bg-[#c00101] hover:bg-[#a00101]"
                                        onClick={handleChangePassword}
                                        disabled={changePassword.isPending || !currentPassword || !newPassword || !confirmPassword}
                                    >
                                        {changePassword.isPending
                                            ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Changing...</>
                                            : 'Change Password'}
                                    </Button>
                                </div>
                            )}
                        </div>
                    </CardContent>
                </Card>

                {/* ── Two-Factor Authentication ─────────────────────────────── */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Shield className={`h-5 w-5 ${profile?.isVerified ? 'text-green-600' : 'text-yellow-500'}`} />
                            Two-Factor Authentication
                        </CardTitle>
                        <CardDescription>OTP verification is used on every login.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        {profile?.isVerified ? (
                            <div className="rounded-lg border border-green-200 bg-green-50 p-4 dark:border-green-900 dark:bg-green-900/10">
                                <div className="flex items-start gap-3">
                                    <div className="rounded-full bg-green-100 p-1 text-green-600 dark:bg-green-900 dark:text-green-400">
                                        <Shield className="h-4 w-4" />
                                    </div>
                                    <div>
                                        <p className="font-medium text-green-800 dark:text-green-400">2FA is Enabled</p>
                                        <p className="text-sm text-green-700 dark:text-green-500">
                                            {maskedPhone
                                                ? `Your account is protected with SMS verification sent to ${maskedPhone}`
                                                : profile.email
                                                    ? `Your account is protected with email verification to ${profile.email.slice(0, 3)}***@${profile.email.split('@')[1]}`
                                                    : 'Your account is protected with OTP verification.'}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <div className="rounded-lg border border-yellow-200 bg-yellow-50 p-4 dark:border-yellow-900 dark:bg-yellow-900/10">
                                <div className="flex items-start gap-3">
                                    <AlertCircle className="h-5 w-5 text-yellow-600 mt-0.5" />
                                    <div>
                                        <p className="font-medium text-yellow-800 dark:text-yellow-400">Account not yet verified</p>
                                        <p className="text-sm text-yellow-700 dark:text-yellow-500">Complete your email verification to enable 2FA protection.</p>
                                    </div>
                                </div>
                            </div>
                        )}
                    </CardContent>
                </Card>

                {/* ── Active Sessions ───────────────────────────────────────── */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Smartphone className="h-5 w-5 text-gray-500" />
                            Active Sessions
                        </CardTitle>
                        <CardDescription>Devices currently signed in to your account.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-3">
                        {sessionsLoading ? (
                            <div className="flex items-center justify-center py-8">
                                <Loader2 className="h-6 w-6 animate-spin text-[#c00101]" />
                            </div>
                        ) : !sessions || sessions.length === 0 ? (
                            <p className="py-4 text-center text-sm text-gray-500">No active sessions found.</p>
                        ) : (
                            sessions.map((session) => (
                                <div
                                    key={session.id}
                                    className="flex items-center justify-between rounded-lg border border-gray-100 p-3 dark:border-gray-800"
                                >
                                    <div className="flex items-center gap-3 min-w-0">
                                        <div className={`rounded-full p-2 ${session.isCurrent ? 'bg-green-100 text-green-600 dark:bg-green-900/30' : 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400'}`}>
                                            <Monitor className="h-5 w-5" />
                                        </div>
                                        <div className="min-w-0">
                                            <p className="font-medium text-gray-900 dark:text-white flex items-center gap-2 flex-wrap">
                                                <span className="truncate max-w-[180px] font-mono text-sm">
                                                    {session.deviceId ? `Device …${session.deviceId.slice(-8)}` : 'Unknown device'}
                                                </span>
                                                {session.isCurrent && (
                                                    <Badge variant="secondary" className="bg-green-100 text-green-700 text-[10px] px-1.5 py-0 h-4 dark:bg-green-900 dark:text-green-400">
                                                        Current
                                                    </Badge>
                                                )}
                                            </p>
                                            <p className="text-sm text-gray-500">
                                                {session.ipAddress ? `${session.ipAddress} • ` : ''}
                                                {session.loginTime
                                                    ? session.isCurrent
                                                        ? `Signed in ${timeAgo(session.loginTime)}`
                                                        : `Last active ${timeAgo(session.loginTime)}`
                                                    : 'Unknown time'}
                                            </p>
                                        </div>
                                    </div>
                                    {!session.isCurrent && (
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            className="shrink-0 text-red-500 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-900/20"
                                            disabled={revokeSession.isPending}
                                            onClick={() => handleRevokeSession(session.id)}
                                        >
                                            <LogOut className="h-4 w-4" />
                                        </Button>
                                    )}
                                </div>
                            ))
                        )}

                        <Button
                            variant="outline"
                            className="w-full mt-2 text-red-600 hover:bg-red-50 hover:text-red-700 dark:hover:bg-red-900/20"
                            disabled={revokeOthers.isPending}
                            onClick={handleRevokeOthers}
                        >
                            {revokeOthers.isPending
                                ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Signing out...</>
                                : 'Sign Out All Other Devices'}
                        </Button>
                    </CardContent>
                </Card>

            </main>
        </div>
    )
}
