// ── Input ─────────────────────────────────────────────────────
export function Input({ label, error, icon: Icon, ...props }) {
  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label className="text-xs font-medium tracking-widest uppercase text-zinc-400 font-display">
          {label}
        </label>
      )}
      <div className="relative">
        {Icon && (
          <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500">
            <Icon size={16} />
          </div>
        )}
        <input
          {...props}
          className={`
            w-full bg-zinc-900 border rounded-xl px-4 py-3 text-sm text-zinc-100
            placeholder:text-zinc-600 font-body
            focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500/50
            transition-all duration-200
            ${Icon ? 'pl-10' : ''}
            ${error
              ? 'border-red-500/50 bg-red-950/20'
              : 'border-zinc-800 hover:border-zinc-700'
            }
          `}
        />
      </div>
      {error && (
        <p className="text-xs text-red-400 font-body">{error}</p>
      )}
    </div>
  )
}

// ── Button ────────────────────────────────────────────────────
export function Button({ children, loading, variant = 'primary', className = '', ...props }) {
  const base = `
    relative w-full py-3 px-6 rounded-xl font-display font-semibold text-sm
    tracking-wide transition-all duration-200 flex items-center justify-center gap-2
    disabled:opacity-50 disabled:cursor-not-allowed
  `
  const variants = {
    primary: `
      bg-emerald-500 hover:bg-emerald-400 text-zinc-950
      shadow-lg shadow-emerald-500/20 hover:shadow-emerald-400/30
      active:scale-[0.98]
    `,
    ghost: `
      bg-zinc-900 hover:bg-zinc-800 text-zinc-300 border border-zinc-800
      hover:border-zinc-700 active:scale-[0.98]
    `,
  }

  return (
    <button
      {...props}
      disabled={loading || props.disabled}
      className={`${base} ${variants[variant]} ${className}`}
    >
      {loading ? (
        <>
          <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
          Processing...
        </>
      ) : children}
    </button>
  )
}

// ── OTP Input ─────────────────────────────────────────────────
import { useRef } from 'react'

export function OtpInput({ value, onChange, length = 6 }) {
  const inputs = useRef([])

  const handleChange = (i, e) => {
    const val = e.target.value.replace(/\D/g, '').slice(-1)
    const arr = value.split('')
    arr[i] = val
    const next = arr.join('')
    onChange(next)
    if (val && i < length - 1) inputs.current[i + 1]?.focus()
  }

  const handleKeyDown = (i, e) => {
    if (e.key === 'Backspace' && !value[i] && i > 0) {
      inputs.current[i - 1]?.focus()
    }
  }

  const handlePaste = (e) => {
    e.preventDefault()
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, length)
    onChange(pasted.padEnd(length, '').slice(0, length))
    inputs.current[Math.min(pasted.length, length - 1)]?.focus()
  }

  return (
    <div className="flex gap-2.5 justify-center">
      {Array.from({ length }).map((_, i) => (
        <input
          key={i}
          ref={(el) => (inputs.current[i] = el)}
          type="text"
          inputMode="numeric"
          maxLength={1}
          value={value[i] || ''}
          onChange={(e) => handleChange(i, e)}
          onKeyDown={(e) => handleKeyDown(i, e)}
          onPaste={handlePaste}
          className={`
            w-11 h-13 text-center text-lg font-mono font-bold
            bg-zinc-900 border rounded-xl text-zinc-100
            focus:outline-none focus:ring-2 focus:ring-emerald-500/60 focus:border-emerald-500
            transition-all duration-150
            ${value[i]
              ? 'border-emerald-500/60 bg-emerald-950/20'
              : 'border-zinc-800 hover:border-zinc-700'
            }
          `}
          style={{ height: '52px' }}
        />
      ))}
    </div>
  )
}

// ── Card ──────────────────────────────────────────────────────
export function Card({ children, className = '' }) {
  return (
    <div className={`bg-zinc-900/60 border border-zinc-800/80 rounded-2xl backdrop-blur-sm ${className}`}>
      {children}
    </div>
  )
}

// ── Badge ─────────────────────────────────────────────────────
export function Badge({ children, color = 'green' }) {
  const colors = {
    green:  'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
    yellow: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
    red:    'bg-red-500/10 text-red-400 border-red-500/20',
    zinc:   'bg-zinc-800 text-zinc-400 border-zinc-700',
  }
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border font-body ${colors[color]}`}>
      {children}
    </span>
  )
}
