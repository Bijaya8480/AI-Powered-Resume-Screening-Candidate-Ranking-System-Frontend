import React, { useState } from 'react'
import { motion } from 'framer-motion'

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [status, setStatus] = useState<'idle' | 'loading' | 'done'>('idle')
  const [error, setError] = useState<string | null>(null)

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-10">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="w-full max-w-md rounded-3xl p-6 bg-white/10 dark:bg-black/30 border border-white/15 dark:border-white/10 backdrop-blur shadow-xl"
      >
        <div className="text-center mb-6">
          <h1 className="mt-0 text-2xl font-bold text-white">Forgot password</h1>
          <p className="mt-1 text-sm text-white/70">Enter your email and we’ll send reset instructions.</p>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-sm text-white/80 mb-1">Email</label>
            <input
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              type="email"
              placeholder="you@company.com"
              className="w-full rounded-2xl px-4 py-3 bg-white/5 border border-white/10 outline-none text-white placeholder:text-white/40"
            />
          </div>

          {error && (
            <div className="rounded-2xl p-3 bg-rose-500/15 border border-rose-500/30 text-rose-100 text-sm">
              {error}
            </div>
          )}

          <motion.button
            whileTap={{ scale: 0.98 }}
            type="button"
            disabled={status === 'loading'}
            className="w-full rounded-2xl px-4 py-3 bg-gradient-to-r from-emerald-400 to-cyan-400 text-black font-semibold shadow-lg disabled:opacity-60"
            onClick={() => {
              setError(null)
              setStatus('done')
            }}
          >
            {status === 'loading' ? 'Sending...' : status === 'done' ? 'Check your email' : 'Send reset link'}
          </motion.button>

          <div className="text-center text-xs text-white/60">
            <a href="/login" className="hover:text-white/90 transition">Back to login</a>
          </div>
        </div>
      </motion.div>
    </div>
  )
}

