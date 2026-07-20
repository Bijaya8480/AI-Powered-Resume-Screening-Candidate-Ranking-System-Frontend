import React, { useEffect, useMemo, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { listMatchesForJob } from '../api/resumes'

export default function CandidatesForJobPage() {
  const { jobId } = useParams()
  const jid = jobId ?? ''

  const [matches, setMatches] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    ;(async () => {
      if (!jid) return
      setLoading(true)
      setError(null)
      try {
        const res = await listMatchesForJob(jid)
        setMatches(res.matches ?? [])
      } catch (e: any) {
        setError(e?.response?.data?.message ?? e?.message ?? 'Failed to load matches')
      } finally {
        setLoading(false)
      }
    })()
  }, [jid])

  const recommendedCount = useMemo(() => {
    return matches.filter((m) => {
      const c = m.match?.categorizedSkills
      return (
        (c?.stronglyRecommended?.length ?? 0) > 0 ||
        (c?.recommended?.length ?? 0) > 0
      )
    }).length
  }, [matches])

  return (
    <div className="min-h-screen">
      <div className="mx-auto max-w-5xl p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold">Candidates</h1>
            <p className="mt-1 text-sm text-white/60">Ranked matching results for this job.</p>
          </div>
          <Link
            to="/jobs"
            className="rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-sm text-white/80 hover:bg-white/10"
          >
            Back to Jobs
          </Link>
        </div>

        <div className="mt-4 rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur">
          <div className="text-sm text-white/70">Job ID</div>
          <div className="mt-1 break-all text-xs text-white/60">{jid}</div>
          <div className="mt-2 text-sm text-white/70">Recommended candidates</div>
          <div className="mt-1 text-2xl font-bold">{recommendedCount}</div>
        </div>

        {error && (
          <div className="mt-4 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-100 p-3 text-sm">{error}</div>
        )}

        <div className="mt-6">
          {loading ? (
            <div className="text-white/60">Loading…</div>
          ) : matches.length === 0 ? (
            <div className="rounded-2xl border border-white/10 bg-white/5 p-6 text-white/60">
              No matches found. Run matching from the AI Matching page.
            </div>
          ) : (
            <div className="space-y-3">
              {matches.map((m) => {
                const c = m.match?.categorizedSkills
                return (
                  <div key={m.match?.resumeId ?? m.rankPosition} className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <div className="text-sm text-white/60">Rank #{m.rankPosition}</div>
                        <div className="text-lg font-semibold text-white">{Math.round(m.match?.matchScore ?? 0)}%</div>
                        <div className="mt-2 text-xs text-white/50">Resume ID: {m.match?.resumeId}</div>
                      </div>
                      <div className="text-right">
                        <div className="text-xs text-white/60">Categories</div>
                        <div className="mt-1 text-sm text-white/80">
                          <span className="mr-2">SR: {c?.stronglyRecommended?.length ?? 0}</span>
                          <span className="mr-2">R: {c?.recommended?.length ?? 0}</span>
                          <span className="mr-2">C: {c?.consider?.length ?? 0}</span>
                          <span>NR: {c?.notRecommended?.length ?? 0}</span>
                        </div>
                      </div>
                    </div>

                    <div className="mt-3 grid gap-3 sm:grid-cols-2">
                      <div>
                        <div className="text-sm font-semibold">Missing</div>
                        <div className="mt-2 flex flex-wrap gap-2">
                          {(m.match?.missingSkills ?? []).slice(0, 8).map((s: string) => (
                            <span key={s} className="rounded-full bg-rose-500/15 border border-rose-500/25 px-3 py-1 text-xs text-rose-100">
                              {s}
                            </span>
                          ))}
                          {(m.match?.missingSkills ?? []).length === 0 && <span className="text-sm text-white/60">—</span>}
                        </div>
                      </div>
                      <div>
                        <div className="text-sm font-semibold">Recommended</div>
                        <div className="mt-2 flex flex-wrap gap-2">
                          {(m.match?.recommendedSkills ?? []).slice(0, 8).map((s: string) => (
                            <span key={s} className="rounded-full bg-emerald-500/15 border border-emerald-500/25 px-3 py-1 text-xs text-emerald-100">
                              {s}
                            </span>
                          ))}
                          {(m.match?.recommendedSkills ?? []).length === 0 && <span className="text-sm text-white/60">—</span>}
                        </div>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

