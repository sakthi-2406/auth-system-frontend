import { useState, useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { authAPI } from '../api/auth'
import { Button, Card, OtpInput } from '../components/UI'
import AuthBg from '../components/AuthBg'

export default function VerifyEmail() {
  const { state } = useLocation()
  const navigate  = useNavigate()
  const [otp, setOtp]         = useState('')
  const [loading, setLoading] = useState(false)
  const [resending, setResending] = useState(false)
  const [cooldown, setCooldown]   = useState(0)

  const userId = state?.userId
  const email  = state?.email

  // Redirect if arrived without state
  useEffect(() => {
    if (!userId) navigate('/register')
  }, [userId, navigate])

  // Cooldown timer for resend
  useEffect(() => {
    if (cooldown <= 0) return
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000)
    return () => clearTimeout(t)
  }, [cooldown])

  const handleVerify = async () => {
    if (otp.length !== 6) return toast.error('Enter the full 6-digit OTP')
    setLoading(true)
    try {
      await authAPI.verifyEmail({ userId, otp })
      toast.success('Email verified!')
      navigate('/login', { state: { verified: true } })
    } catch (err) {
      toast.error(err.response?.data?.message || 'Verification failed')
    } finally {
      setLoading(false)
    }
  }

  const handleResend = async () => {
    if (cooldown > 0) return
    setResending(true)
    try {
      await authAPI.resendEmailOtp({ userId })
      toast.success('New OTP sent!')
      setCooldown(60)
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to resend')
    } finally {
      setResending(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <AuthBg />

      <div className="w-full max-w-md space-y-6 animate-fade-up">
        <div className="text-center space-y-2">
          {/* Animated envelope icon */}
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 mb-2 relative">
            <span className="text-3xl">✉️</span>
            <span className="absolute -top-1 -right-1 w-4 h-4 bg-emerald-500 rounded-full animate-pulse-slow" />
          </div>
          <h1 className="text-3xl font-display font-bold text-zinc-50 tracking-tight">
            Check your email
          </h1>
          <p className="text-sm text-zinc-500 font-body">
            We sent a 6-digit code to
          </p>
          <p className="text-sm font-mono font-medium text-emerald-400 bg-emerald-500/10 px-3 py-1.5 rounded-lg inline-block">
            {email || 'your email'}
          </p>
        </div>

        <Card className="p-8 space-y-6">
          <div className="space-y-3">
            <p className="text-xs font-display font-medium tracking-widest uppercase text-zinc-400 text-center">
              Enter OTP
            </p>
            <OtpInput value={otp} onChange={setOtp} length={6} />
          </div>

          <Button onClick={handleVerify} loading={loading} disabled={otp.length !== 6}>
            Verify Email
          </Button>

          <div className="text-center">
            <p className="text-sm text-zinc-500 font-body">
              Didn't receive it?{' '}
              <button
                onClick={handleResend}
                disabled={cooldown > 0 || resending}
                className="text-emerald-400 hover:text-emerald-300 font-medium transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
              >
                {cooldown > 0 ? `Resend in ${cooldown}s` : resending ? 'Sending...' : 'Resend OTP'}
              </button>
            </p>
          </div>
        </Card>

        {/* Steps indicator */}
        <div className="flex items-center justify-center gap-2">
          {['Register', 'Verify Email', 'Login', 'Verify Phone'].map((step, i) => (
            <div key={step} className="flex items-center gap-2">
              <div className={`flex items-center gap-1.5 ${i === 1 ? 'text-emerald-400' : i < 1 ? 'text-zinc-400' : 'text-zinc-700'}`}>
                <div className={`w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold font-display
                  ${i === 1 ? 'bg-emerald-500 text-zinc-950' : i < 1 ? 'bg-zinc-700 text-zinc-300' : 'bg-zinc-900 border border-zinc-800 text-zinc-600'}`}>
                  {i < 1 ? '✓' : i + 1}
                </div>
              </div>
              {i < 3 && <div className={`w-6 h-px ${i < 1 ? 'bg-zinc-600' : 'bg-zinc-800'}`} />}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
