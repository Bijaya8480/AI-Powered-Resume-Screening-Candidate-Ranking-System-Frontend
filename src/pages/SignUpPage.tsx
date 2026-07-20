import React, { useEffect, useMemo, useState } from 'react'
import { useForm } from 'react-hook-form'
import { useDispatch, useSelector } from 'react-redux'
import { Navigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import type { RootState, AppDispatch } from '../store'
import { logout } from '../store/authSlice'
import axios from 'axios'

type FormValues = {
  email: string
  password: string
  role: 'admin' | 'recruiter'
}

const apiBase = (import.meta as any).env?.VITE_API_BASE_URL ?? 'http://localhost:4000'

export default function SignUpPage() {
  const dispatch = useDispatch<AppDispatch>()
  const { token, user } = useSelector((s: RootState) => s.auth)

  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const saved = localStorage.getItem('theme')
    return saved === 'dark' || saved === 'light' ? saved : 'dark'
  })

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
    localStorage.setItem('theme', theme)
  }, [theme])

  const canRedirect = useMemo(() => Boolean(token && user), [token, user])

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset
  } = useForm<FormValues>({
    defaultValues: {
      email: '',
      password: '',
      role: 'admin'
    }
  })

  const [status, setStatus] = useState<'idle' | 'loading' | 'failed'>('idle')
  const [error, setError] = useState<string | null>(null)

  const onSubmit = handleSubmit(async (values) => {
    setError(null)
    setStatus('loading')
    try {
      const res = await axios.post(`${apiBase}/api/auth/registation`, values, {
        headers: { 'Content-Type': 'application/json' }
      })

      // backend returns { token, user }
      const { token: newToken } = res.data as { token: string }
      if (newToken) localStorage.setItem('auth_token', newToken)

      // reload to let existing auth flow pick up token
      window.location.href = '/dashboard'
    } catch (e: any) {
      setStatus('failed')
      setError(e?.response?.data?.message ?? e?.response?.data?.errors?.[0]?.msg ?? e?.message ?? 'Sign up failed')
    } finally {
      setStatus('idle')
      reset({ email: '', password: '', role: values.role })
    }
  })

  if (canRedirect) return <Navigate to="/dashboard" replace />

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-10">
      <div className="absolute top-5 right-5 flex items-center gap-3">
        <button
          type="button"
          onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
          className="px-3 py-2 rounded-xl bg-white/10 dark:bg-black/20 border border-white/15 dark:border-white/10 text-sm backdrop-blur"
        >
          {theme === 'dark' ? 'Dark' : 'Light'}
        </button>
        <button
          type="button"
          onClick={() => dispatch(logout())}
          className="px-3 py-2 rounded-xl bg-white/10 dark:bg-black/20 border border-white/15 dark:border-white/10 text-sm backdrop-blur"
        >
          Clear token
        </button>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="w-full max-w-md rounded-3xl p-6 bg-white/10 dark:bg-black/30 border border-white/15 dark:border-white/10 backdrop-blur shadow-xl"
      >
        <div className="text-center mb-6">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 border border-white/15">
            <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block" />
            <span className="text-xs text-emerald-200">AI Career Assistant</span>
          </div>
          <h1 className="mt-4 text-2xl font-bold text-white">Sign up</h1>
          <p className="mt-1 text-sm text-white/70">Create an account to access dashboard</p>
        </div>

        <form onSubmit={onSubmit} className="space-y-4">
          <div className="flex gap-2">
            <label className="flex-1 cursor-pointer rounded-2xl p-3 border bg-white/5 border-white/10 hover:bg-white/10">
              <input type="radio" value="admin" {...register('role')} className="mr-2" />
              <span className="text-sm text-white">Admin</span>
            </label>

            <label className="flex-1 cursor-pointer rounded-2xl p-3 border bg-white/5 border-white/10 hover:bg-white/10">
              <input type="radio" value="recruiter" {...register('role')} className="mr-2" />
              <span className="text-sm text-white">Recruiter</span>
            </label>
          </div>

          <div>
            <label className="block text-sm text-white/80 mb-1">Email</label>
            <input
              {...register('email', { required: true })}
              type="email"
              placeholder="you@company.com"
              className="w-full rounded-2xl px-4 py-3 bg-white/5 border border-white/10 outline-none text-white placeholder:text-white/40"
            />
            {errors.email && <p className="mt-1 text-xs text-rose-200">Email is required</p>}
          </div>

          <div>
            <label className="block text-sm text-white/80 mb-1">Password</label>
            <input
              {...register('password', { required: true, minLength: 6 })}
              type="password"
              placeholder="At least 6 characters"
              className="w-full rounded-2xl px-4 py-3 bg-white/5 border border-white/10 outline-none text-white placeholder:text-white/40"
            />
            {errors.password && <p className="mt-1 text-xs text-rose-200">Min 6 characters</p>}
          </div>

          {error && <div className="rounded-2xl p-3 bg-rose-500/15 border border-rose-500/30 text-rose-100 text-sm">{error}</div>}

          <motion.button
            whileTap={{ scale: 0.98 }}
            disabled={status === 'loading'}
            type="submit"
            className="w-full rounded-2xl px-4 py-3 bg-gradient-to-r from-emerald-400 to-cyan-400 text-black font-semibold shadow-lg disabled:opacity-60"
          >
            {status === 'loading' ? 'Creating...' : 'Create account'}
          </motion.button>

          <div className="flex items-center justify-between text-xs text-white/60 pt-2">
            <a href="/login" className="hover:text-white/90 transition">Already have an account? Sign in</a>
          </div>
        </form>
      </motion.div>
    </div>
  )
}

