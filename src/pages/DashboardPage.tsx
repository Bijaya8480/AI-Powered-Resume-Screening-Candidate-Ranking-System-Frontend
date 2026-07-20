import React, { useEffect, useMemo, useState } from 'react'
import { useSelector } from 'react-redux'
import { Link } from 'react-router-dom'
import type { RootState } from '../store'
import {
  getDashboardSummary,
  getDashboardTrends,
  getSkillDistribution,
  getTopSkills
} from '../api/dashboard'

import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell
} from 'recharts'

export default function DashboardPage() {
  const token = useSelector((s: RootState) => s.auth.token)

  const tokenStatus = useMemo(() => (token ? 'Present' : 'Missing'), [token])

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [summary, setSummary] = useState<{
    totalJobs: number
    totalCandidates: number
    recommendedCandidates: number
    averageMatchScore: number
  } | null>(null)

  const [trends, setTrends] = useState<any>(null)
  const [skillDistribution, setSkillDistribution] = useState<any>(null)
  const [topSkills, setTopSkills] = useState<any>(null)

  useEffect(() => {
    ;(async () => {
      setLoading(true)
      setError(null)
      try {
        const s = await getDashboardSummary()
        const t = await getDashboardTrends()
        const sd = await getSkillDistribution()
        const ts = await getTopSkills()
        setSummary(s)
        setTrends(t)
        setSkillDistribution(sd)
        setTopSkills(ts)
      } catch (e: any) {
        setError(e?.response?.data?.message ?? e?.message ?? 'Failed to load dashboard')
      } finally {
        setLoading(false)
      }
    })()
  }, [])

  return (
    <div className="min-h-screen">
      <div className="mx-auto max-w-5xl p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-semibold">Dashboard</h1>
            <p className="mt-1 text-sm text-white/60">AI-powered resume screening & candidate matching</p>
          </div>
          <div className="rounded-xl border border-white/10 bg-white/5 p-4 backdrop-blur">
            <div className="text-sm text-white/70">Auth token</div>
            <div className="mt-1 break-all text-xs text-white/60">{tokenStatus}</div>
          </div>
        </div>

        {error && (
          <div className="mt-4 rounded-xl border border-rose-500/30 bg-rose-500/10 p-4 text-rose-100 text-sm">
            {error}
          </div>
        )}

        {loading ? (
          <div className="mt-6 grid gap-4 md:grid-cols-4">
            <MetricCard title="Total Jobs" value={0} tone="cyan" />
            <MetricCard title="Total Candidates" value={0} tone="violet" />
            <MetricCard title="Recommended Candidates" value={0} tone="emerald" />
            <MetricCard title="Average Match Score" value={'0%'} tone="amber" />
          </div>
        ) : (
          <div className="mt-6 grid gap-4 md:grid-cols-4">
            <MetricCard title="Total Jobs" value={summary?.totalJobs ?? 0} tone="cyan" />
            <MetricCard title="Total Candidates" value={summary?.totalCandidates ?? 0} tone="violet" />
            <MetricCard
              title="Recommended Candidates"
              value={summary?.recommendedCandidates ?? 0}
              tone="emerald"
            />
            <MetricCard
              title="Average Match Score"
              value={`${Math.round(summary?.averageMatchScore ?? 0)}%`}
              tone="amber"
            />
          </div>
        )}



        <div className="mt-6 grid gap-4 lg:grid-cols-2">
          <GlassPanel title="Hiring Trend (Jobs created last 14 days)">
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={trends?.hiringTrend ?? []}>
                  <XAxis dataKey="date" stroke="#a3a3a3" />
                  <YAxis stroke="#a3a3a3" />
                  <Tooltip />
                  <Line type="monotone" dataKey="count" stroke="#22d3ee" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </GlassPanel>

          <GlassPanel title="Top Skills (by job requirements)">
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={(topSkills?.topSkills ?? []).slice(0, 10)}>
                  <XAxis dataKey="skill" stroke="#a3a3a3" tick={{ fontSize: 12 }} />
                  <YAxis stroke="#a3a3a3" />
                  <Tooltip />
                  <Bar dataKey="count" fill="#34d399" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </GlassPanel>

          <GlassPanel title="Skill Distribution (from match categories)">
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={(skillDistribution?.skillDistribution ?? []).slice(0, 6)}
                    dataKey="count"
                    nameKey="skill"
                    cx="50%"
                    cy="50%"
                    outerRadius={90}
                    label
                  >
                    {(skillDistribution?.skillDistribution ?? []).slice(0, 6).map((_: any, idx: number) => (
                      <Cell key={idx} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </GlassPanel>

          <div className="rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur">
            <h2 className="text-base font-semibold">Quick Actions</h2>
            <p className="mt-1 text-sm text-white/60">Go to the parts of the app you use most.</p>

            <div className="mt-4 grid gap-4 sm:grid-cols-3">
              <DashboardCard
                title="AI Matching"
                description="Upload resumes + run matches"
                href="/ai-matching"
                cta="Open"
                tone="emerald"
              />
              <DashboardCard
                title="Jobs"
                description="Create + manage roles"
                href="/jobs"
                cta="Manage"
                tone="cyan"
              />
              <DashboardCard
                title="Candidates"
                description="View ranked results"
                href="/jobs"
                cta="View"
                tone="violet"
              />
            </div>

            {loading && <div className="mt-4 text-xs text-white/50">Loading…</div>}
          </div>
        </div>
      </div>
    </div>
  )
}

const PIE_COLORS = ['#22d3ee', '#34d399', '#fbbf24', '#a78bfa', '#fb7185', '#60a5fa']

function MetricCard({
  title,
  value,
  tone
}: {
  title: string
  value: number | string
  tone: 'cyan' | 'violet' | 'emerald' | 'amber'
}) {
  const toneClass =
    tone === 'cyan'
      ? 'border-cyan-500/25 bg-cyan-500/10'
      : tone === 'violet'
        ? 'border-violet-500/25 bg-violet-500/10'
        : tone === 'emerald'
          ? 'border-emerald-500/25 bg-emerald-500/10'
          : 'border-amber-500/25 bg-amber-500/10'

  return (
    <div className={`rounded-2xl border ${toneClass} p-4 backdrop-blur`}>
      <div className="text-xs text-white/70">{title}</div>
      <div className="mt-2 text-2xl font-bold text-white">{value}</div>
    </div>
  )
}

function GlassPanel({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur">
      <h2 className="text-base font-semibold">{title}</h2>
      <div className="mt-3">{children}</div>
    </div>
  )
}

function DashboardCard({
  title,
  description,
  href,
  cta,
  tone
}: {
  title: string
  description: string
  href: string
  cta: string
  tone: 'emerald' | 'cyan' | 'violet'
}) {
  const toneClass =
    tone === 'emerald'
      ? 'bg-emerald-500/10 border-emerald-500/25'
      : tone === 'cyan'
        ? 'bg-cyan-500/10 border-cyan-500/25'
        : 'bg-violet-500/10 border-violet-500/25'

  return (
    <Link
      to={href}
      className={`group rounded-2xl border ${toneClass} p-4 backdrop-blur hover:brightness-110 transition`}
    >
      <div className="text-sm font-semibold">{title}</div>
      <div className="mt-2 text-xs text-white/60">{description}</div>
      <div className="mt-3 flex items-center justify-between">
        <span className="text-xs text-white/70 group-hover:text-white transition">{cta}</span>
        <span className="text-lg leading-none text-white/70">→</span>
      </div>
    </Link>
  )
}



