import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { authAPI } from '../api/auth'
import { Input, Button, Card } from '../components/UI'
import AuthBg from '../components/AuthBg'

export default function Register() {
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', confirm: '' })
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)

  const set = (k) => (e) => setForm((p) => ({ ...p, [k]: e.target.value }))

  const validate = () => {
    const e = {}
    if (!form.name.trim())          e.name     = 'Name is required'
    if (!form.email.trim())         e.email    = 'Email is required'
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = 'Invalid email address'
    if (!form.phone.trim())         e.phone    = 'Phone is required'
    else if (!/^\+\d{10,15}$/.test(form.phone)) e.phone = 'Use E.164 format e.g. +919876543210'
    if (!form.password)             e.password = 'Password is required'
    else if (form.password.length < 6) e.password = 'Minimum 6 characters'
    if (form.password !== form.confirm) e.confirm = 'Passwords do not match'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!validate()) return
    setLoading(true)
    try {
      const res = await authAPI.register({
        name: form.name,
        email: form.email,
        phone: form.phone,
        password: form.password,
      })
      toast.success('OTP sent to your email!')
      navigate('/verify-email', { state: { userId: res.data.userId, email: form.email } })
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <AuthBg />

      <div className="w-full max-w-md space-y-6 animate-fade-up">
        {/* Logo / Brand */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 mb-2">
            <span className="text-emerald-400 text-xl">⬡</span>
          </div>
          <h1 className="text-3xl font-display font-bold text-zinc-50 tracking-tight">
            Create account
          </h1>
          <p className="text-sm text-zinc-500 font-body">
            Already have one?{' '}
            <Link to="/login" className="text-emerald-400 hover:text-emerald-300 font-medium transition-colors">
              Sign in
            </Link>
          </p>
        </div>

        <Card className="p-6 space-y-4">
          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Full name"
              type="text"
              placeholder="John Doe"
              value={form.name}
              onChange={set('name')}
              error={errors.name}
            />
            <Input
              label="Email address"
              type="email"
              placeholder="you@example.com"
              value={form.email}
              onChange={set('email')}
              error={errors.email}
            />
            <Input
              label="Phone number"
              type="tel"
              placeholder="+919876543210"
              value={form.phone}
              onChange={set('phone')}
              error={errors.phone}
            />
            <p className="text-xs text-zinc-600 -mt-2 font-body">
              Include country code e.g. +91 for India
            </p>
            <Input
              label="Password"
              type="password"
              placeholder="Min. 6 characters"
              value={form.password}
              onChange={set('password')}
              error={errors.password}
            />
            <Input
              label="Confirm password"
              type="password"
              placeholder="Repeat your password"
              value={form.confirm}
              onChange={set('confirm')}
              error={errors.confirm}
            />

            {/* Password strength indicator */}
            {form.password && (
              <div className="space-y-1.5">
                <div className="flex gap-1">
                  {[1,2,3,4].map((n) => {
                    const strength = [
                      form.password.length >= 6,
                      /[A-Z]/.test(form.password),
                      /[0-9]/.test(form.password),
                      /[^A-Za-z0-9]/.test(form.password),
                    ]
                    const filled = strength.filter(Boolean).length >= n
                    return (
                      <div
                        key={n}
                        className={`h-1 flex-1 rounded-full transition-colors duration-300 ${
                          filled
                            ? strength.filter(Boolean).length <= 1 ? 'bg-red-500'
                            : strength.filter(Boolean).length <= 2 ? 'bg-amber-500'
                            : 'bg-emerald-500'
                            : 'bg-zinc-800'
                        }`}
                      />
                    )
                  })}
                </div>
                <p className="text-xs text-zinc-600 font-body">
                  Stronger: add uppercase, numbers, symbols
                </p>
              </div>
            )}

            <Button type="submit" loading={loading} className="mt-2">
              Create Account
            </Button>
          </form>
        </Card>

        <p className="text-center text-xs text-zinc-600 font-body">
          By registering you agree to our Terms of Service
        </p>
      </div>
    </div>
  )
}
