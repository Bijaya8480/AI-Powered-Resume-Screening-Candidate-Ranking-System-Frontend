import React, { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import type { Job } from '../api/jobs'
import { listJobs, deleteJob } from '../api/jobs'

export default function JobsListPage() {
  const [jobs, setJobs] = useState<Job[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const navigate = useNavigate()

  async function refresh() {
    setLoading(true)
    setError(null)
    try {
      const res = await listJobs()
      setJobs(res.jobs ?? [])
    } catch (e: any) {
      setError(e?.message ?? 'Failed to load jobs')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    refresh()
  }, [])

  return (
    <div className="min-h-screen">
      <div className="mx-auto max-w-5xl p-6">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold">Jobs</h1>
            <p className="mt-1 text-sm text-white/60">Create and manage job descriptions.</p>
          </div>

          <div className="flex items-center gap-2">
            <Link
              to="/jobs/new"
              className="rounded-xl bg-emerald-400 px-4 py-2 font-semibold text-black shadow hover:brightness-95"
            >
              + New Job
            </Link>
            <button
              type="button"
              onClick={() => refresh()}
              className="rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-sm text-white/80 hover:bg-white/10"
            >
              Refresh
            </button>
          </div>
        </div>

        {error && <div className="mt-4 rounded-xl bg-rose-500/15 border border-rose-500/30 p-3 text-rose-100 text-sm">{error}</div>}

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {jobs.map((job) => (
            <div key={job._id ?? job.id} className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="text-base font-semibold text-white">{job.title}</div>
                  <div className="mt-1 text-sm text-white/70">{job.company}</div>
                  <div className="mt-2 text-xs text-white/50">{job.location || '—'} {job.jobType ? `• ${job.jobType}` : ''}</div>
                </div>

                <div className="flex flex-col gap-2">
                  <button
                    type="button"
                    onClick={() => navigate(`/jobs/${job._id ?? job.id}`)}
                    className="rounded-xl border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-white/80 hover:bg-white/10"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      if (!confirm('Delete this job?')) return
                      await deleteJob(String(job._id ?? job.id))
                      await refresh()
                    }}
                    className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-1.5 text-xs text-rose-100 hover:bg-rose-500/15"
                  >
                    Delete
                  </button>
                </div>
              </div>

              <div className="mt-3 line-clamp-3 text-sm text-white/70">{job.description}</div>

              <div className="mt-3 flex flex-wrap gap-2">
                {(job.skills ?? []).slice(0, 8).map((s) => (
                  <span key={s} className="rounded-full bg-white/10 px-3 py-1 text-xs text-white/70">
                    {s}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>

        {loading && <div className="mt-8 text-white/60">Loading…</div>}
        {!loading && jobs.length === 0 && (
          <div className="mt-8 rounded-2xl border border-white/10 bg-white/5 p-6 text-white/60">
            No jobs yet.
          </div>
        )}
      </div>
    </div>
  )
}

