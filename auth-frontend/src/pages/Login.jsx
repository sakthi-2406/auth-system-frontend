import { useState, useEffect } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import toast from 'react-hot-toast'
import { authAPI } from '../api/auth'
import { Input, Button, Card } from '../components/UI'
import { useAuth } from '../context/AuthContext'
import AuthBg from '../components/AuthBg'

export default function Login() {
  const navigate       = useNavigate()
  const { state }      = useLocation()
  const { login }      = useAuth()
  const [form, setForm]       = useState({ email: '', password: '' })
  const [errors, setErrors]   = useState({})
  const [loading, setLoading] = useState(false)
  const [showPass, setShowPass] = useState(false)

  useEffect(() => {
    if (state?.verified) toast.success('Email verified! You can now log in.')
  }, [state])

  const set = (k) => (e) => setForm((p) => ({ ...p, [k]: e.target.value }))

  const validate = () => {
    const e = {}
    if (!form.email)    e.email    = 'Email is required'
    if (!form.password) e.password = 'Password is required'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!validate()) return
    setLoading(true)
    try {
      const res = await authAPI.login(form)
      login(res.data.token, res.data.user)
      toast.success(`Welcome back, ${res.data.user.name.split(' ')[0]}!`)
      navigate('/dashboard')
    } catch (err) {
      const msg = err.response?.data?.message || 'Login failed'
      if (err.response?.status === 403) {
        toast.error('Please verify your email first')
        navigate('/verify-email', {
          state: { userId: err.response.data.userId, email: form.email }
        })
      } else {
        toast.error(msg)
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <AuthBg />

      <div className="w-full max-w-md space-y-6 animate-fade-up">
        <div className="text-center space-y-2">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 mb-2">
            <span className="text-emerald-400 text-xl">⬡</span>
          </div>
          <h1 className="text-3xl font-display font-bold text-zinc-50 tracking-tight">
            Welcome back
          </h1>
          <p className="text-sm text-zinc-500 font-body">
            No account?{' '}
            <Link to="/register" className="text-emerald-400 hover:text-emerald-300 font-medium transition-colors">
              Create one
            </Link>
          </p>
        </div>

        <Card className="p-6 space-y-4">
          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Email address"
              type="email"
              placeholder="you@example.com"
              value={form.email}
              onChange={set('email')}
              error={errors.email}
              autoComplete="email"
            />

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-medium tracking-widest uppercase text-zinc-400 font-display">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPass ? 'text' : 'password'}
                  placeholder="Your password"
                  value={form.password}
                  onChange={set('password')}
                  autoComplete="current-password"
                  className={`
                    w-full bg-zinc-900 border rounded-xl px-4 py-3 pr-12 text-sm text-zinc-100
                    placeholder:text-zinc-600 font-body focus:outline-none focus:ring-2
                    focus:ring-emerald-500/50 focus:border-emerald-500/50 transition-all duration-200
                    ${errors.password ? 'border-red-500/50 bg-red-950/20' : 'border-zinc-800 hover:border-zinc-700'}
                  `}
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-300 transition-colors text-xs font-mono"
                >
                  {showPass ? 'HIDE' : 'SHOW'}
                </button>
              </div>
              {errors.password && <p className="text-xs text-red-400 font-body">{errors.password}</p>}
            </div>

            <Button type="submit" loading={loading}>
              Sign In
            </Button>
          </form>
        </Card>
      </div>
    </div>
  )
}
