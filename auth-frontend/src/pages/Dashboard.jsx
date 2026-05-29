import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { authAPI } from '../api/auth'
import { Button, Card, Badge, OtpInput } from '../components/UI'
import { useAuth } from '../context/AuthContext'
import AuthBg from '../components/AuthBg'

export default function Dashboard() {
  const { user, logout, login } = useAuth()
  const navigate = useNavigate()

  const [profile, setProfile]     = useState(null)
  const [loadingProfile, setLoadingProfile] = useState(true)

  // Phone OTP states
  const [phoneStep, setPhoneStep]     = useState('idle')  // idle | sent | verifying
  const [phoneOtp, setPhoneOtp]       = useState('')
  const [sendingOtp, setSendingOtp]   = useState(false)
  const [verifyingOtp, setVerifyingOtp] = useState(false)
  const [cooldown, setCooldown]       = useState(0)

  useEffect(() => {
    fetchProfile()
  }, [])

  useEffect(() => {
    if (cooldown <= 0) return
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000)
    return () => clearTimeout(t)
  }, [cooldown])

  const fetchProfile = async () => {
    try {
      const res = await authAPI.getProfile()
      setProfile(res.data.user)
    } catch {
      toast.error('Session expired. Please login again.')
      logout()
      navigate('/login')
    } finally {
      setLoadingProfile(false)
    }
  }

  const handleSendPhoneOtp = async () => {
    if (cooldown > 0) return
    setSendingOtp(true)
    try {
      await authAPI.sendPhoneOtp({ userId: profile._id || profile.id })
      toast.success('OTP sent to your phone!')
      setPhoneStep('sent')
      setCooldown(60)
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send OTP')
    } finally {
      setSendingOtp(false)
    }
  }

  const handleVerifyPhone = async () => {
    if (phoneOtp.length !== 6) return toast.error('Enter the full 6-digit OTP')
    setVerifyingOtp(true)
    try {
      await authAPI.verifyPhone({ userId: profile._id || profile.id, otp: phoneOtp })
      toast.success('Phone verified!')
      setPhoneStep('idle')
      setPhoneOtp('')
      // Refresh profile
      const res = await authAPI.getProfile()
      setProfile(res.data.user)
      // Update stored user
      login(localStorage.getItem('token'), res.data.user)
    } catch (err) {
      toast.error(err.response?.data?.message || 'Verification failed')
    } finally {
      setVerifyingOtp(false)
    }
  }

  const handleLogout = () => {
    logout()
    toast.success('Logged out')
    navigate('/login')
  }

  if (loadingProfile) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <AuthBg />
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-zinc-500 text-sm font-body">Loading profile...</p>
        </div>
      </div>
    )
  }

  const initials = profile?.name?.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2)

  return (
    <div className="min-h-screen p-4 py-10">
      <AuthBg />

      <div className="max-w-lg mx-auto space-y-4 animate-fade-up">

        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center">
              <span className="text-emerald-400 font-display font-bold text-sm">{initials}</span>
            </div>
            <div>
              <h1 className="text-lg font-display font-bold text-zinc-50">Dashboard</h1>
              <p className="text-xs text-zinc-500 font-body">Account Overview</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="text-xs text-zinc-500 hover:text-red-400 transition-colors font-body px-3 py-1.5 rounded-lg hover:bg-red-500/10 border border-transparent hover:border-red-500/20"
          >
            Sign out
          </button>
        </div>

        {/* Profile Card */}
        <Card className="p-6 space-y-4">
          <h2 className="text-xs font-display font-semibold tracking-widest uppercase text-zinc-500">
            Profile
          </h2>

          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-emerald-500/20 to-teal-500/20 border border-emerald-500/20 flex items-center justify-center flex-shrink-0">
              <span className="text-emerald-400 font-display font-bold text-xl">{initials}</span>
            </div>
            <div>
              <p className="font-display font-semibold text-zinc-100 text-lg">{profile?.name}</p>
              <p className="text-sm text-zinc-500 font-body">{profile?.email}</p>
              {profile?.phone && (
                <p className="text-sm text-zinc-500 font-mono mt-0.5">{profile?.phone}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-2 border-t border-zinc-800">
            <div className="space-y-1">
              <p className="text-xs text-zinc-600 font-body">Member since</p>
              <p className="text-sm font-mono text-zinc-300">
                {new Date(profile?.createdAt).toLocaleDateString('en-IN', {
                  day: 'numeric', month: 'short', year: 'numeric'
                })}
              </p>
            </div>
            <div className="space-y-1">
              <p className="text-xs text-zinc-600 font-body">Account ID</p>
              <p className="text-xs font-mono text-zinc-500 truncate">
                {(profile?._id || profile?.id)?.slice(-12)}...
              </p>
            </div>
          </div>
        </Card>

        {/* Verification Status Card */}
        <Card className="p-6 space-y-4">
          <h2 className="text-xs font-display font-semibold tracking-widest uppercase text-zinc-500">
            Verification Status
          </h2>

          {/* Email */}
          <div className="flex items-center justify-between p-3 rounded-xl bg-zinc-950/50 border border-zinc-800">
            <div className="flex items-center gap-3">
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-sm
                ${profile?.isEmailVerified ? 'bg-emerald-500/10 border border-emerald-500/20' : 'bg-zinc-800 border border-zinc-700'}`}>
                ✉️
              </div>
              <div>
                <p className="text-sm font-display font-medium text-zinc-200">Email</p>
                <p className="text-xs text-zinc-500 font-body truncate max-w-[180px]">{profile?.email}</p>
              </div>
            </div>
            <Badge color={profile?.isEmailVerified ? 'green' : 'yellow'}>
              {profile?.isEmailVerified ? '✓ Verified' : '⏳ Pending'}
            </Badge>
          </div>

          {/* Phone */}
          <div className="flex items-center justify-between p-3 rounded-xl bg-zinc-950/50 border border-zinc-800">
            <div className="flex items-center gap-3">
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-sm
                ${profile?.isPhoneVerified ? 'bg-emerald-500/10 border border-emerald-500/20' : 'bg-zinc-800 border border-zinc-700'}`}>
                📱
              </div>
              <div>
                <p className="text-sm font-display font-medium text-zinc-200">Phone</p>
                <p className="text-xs text-zinc-500 font-mono">{profile?.phone || 'Not added'}</p>
              </div>
            </div>
            <Badge color={profile?.isPhoneVerified ? 'green' : 'yellow'}>
              {profile?.isPhoneVerified ? '✓ Verified' : '⏳ Pending'}
            </Badge>
          </div>
        </Card>

        {/* Phone OTP Verification Card */}
        {!profile?.isPhoneVerified && profile?.phone && (
          <Card className="p-6 space-y-4">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
              <h2 className="text-xs font-display font-semibold tracking-widest uppercase text-zinc-500">
                Verify Phone Number
              </h2>
            </div>

            <p className="text-sm text-zinc-400 font-body">
              Verify your phone number{' '}
              <span className="text-zinc-200 font-mono">{profile?.phone}</span>{' '}
              to secure your account.
            </p>

            {phoneStep === 'idle' && (
              <Button
                onClick={handleSendPhoneOtp}
                loading={sendingOtp}
                variant="ghost"
              >
                Send SMS OTP
              </Button>
            )}

            {phoneStep === 'sent' && (
              <div className="space-y-4">
                <div className="space-y-3">
                  <p className="text-xs font-display font-medium tracking-widest uppercase text-zinc-400 text-center">
                    Enter OTP from SMS
                  </p>
                  <OtpInput value={phoneOtp} onChange={setPhoneOtp} length={6} />
                </div>

                <Button
                  onClick={handleVerifyPhone}
                  loading={verifyingOtp}
                  disabled={phoneOtp.length !== 6}
                >
                  Verify Phone
                </Button>

                <p className="text-center text-xs text-zinc-600 font-body">
                  Didn't get it?{' '}
                  <button
                    onClick={handleSendPhoneOtp}
                    disabled={cooldown > 0 || sendingOtp}
                    className="text-emerald-400 hover:text-emerald-300 transition-colors disabled:opacity-40"
                  >
                    {cooldown > 0 ? `Resend in ${cooldown}s` : 'Resend'}
                  </button>
                </p>
              </div>
            )}
          </Card>
        )}

        {/* All verified */}
        {profile?.isEmailVerified && profile?.isPhoneVerified && (
          <Card className="p-5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-lg">
                🛡️
              </div>
              <div>
                <p className="font-display font-semibold text-emerald-400">Fully Verified</p>
                <p className="text-xs text-zinc-500 font-body">
                  Both email and phone verified. Your account is secure.
                </p>
              </div>
            </div>
          </Card>
        )}
      </div>
    </div>
  )
}
