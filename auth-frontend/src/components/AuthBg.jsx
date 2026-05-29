export default function AuthBg() {
  return (
    <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
      {/* Grid pattern */}
      <div
        className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage: `
            linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)
          `,
          backgroundSize: '40px 40px',
        }}
      />

      {/* Glow orbs */}
      <div className="absolute top-[-20%] left-[-10%] w-[600px] h-[600px] rounded-full bg-emerald-500/5 blur-[120px]" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[500px] h-[500px] rounded-full bg-teal-500/5 blur-[100px]" />

      {/* Diagonal accent line */}
      <div
        className="absolute top-0 right-[20%] w-px h-full opacity-10"
        style={{ background: 'linear-gradient(to bottom, transparent, #10b981, transparent)' }}
      />
      <div
        className="absolute top-0 left-[30%] w-px h-full opacity-5"
        style={{ background: 'linear-gradient(to bottom, transparent, #10b981, transparent)' }}
      />
    </div>
  )
}
