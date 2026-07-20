import React, { useMemo, useState } from 'react'
import { useForm } from 'react-hook-form'
import type { RootState } from '../store'
import { useSelector } from 'react-redux'
import { uploadResume, runMatching } from '../api/resumes'
import { listJobs } from '../api/jobs'
import type { Job } from '../api/jobs'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'

type FormValues = {
  jobId: string
  resumeId: string
}

export default function MatchingPage() {
  const token = useSelector((s: RootState) => s.auth.token)
  const navigate = useNavigate()

  const [jobs, setJobs] = useState<Job[]>([])
  const [jobsLoading, setJobsLoading] = useState(true)
  const [jobsError, setJobsError] = useState<string | null>(null)

  const [selectedResume, setSelectedResume] = useState<{ id: string; skills: string[] } | null>(null)
  const [uploading, setUploading] = useState(false)
  const [uploadError, setUploadError] = useState<string | null>(null)

  const [running, setRunning] = useState(false)
  const [result, setResult] = useState<any | null>(null)
  const [error, setError] = useState<string | null>(null)

  const { register, handleSubmit, reset } = useForm<FormValues>({
    defaultValues: {
      jobId: '',
      resumeId: ''
    }
  })

  const canSubmit = useMemo(() => Boolean(token && selectedResume?.id), [token, selectedResume])

  React.useEffect(() => {
    ;(async () => {
      setJobsLoading(true)
      setJobsError(null)
      try {
        const res = await listJobs()
        setJobs(res.jobs ?? [])
      } catch (e: any) {
        setJobsError(e?.message ?? 'Failed to load jobs')
      } finally {
        setJobsLoading(false)
      }
    })()
  }, [])

  async function onUpload(file: File) {
    setUploading(true)
    setUploadError(null)
    try {
      const res = await uploadResume(file)
      setSelectedResume({ id: res.id, skills: res.extracted.skills ?? [] })
      reset({ jobId: '', resumeId: res.id })
    } catch (e: any) {
      setUploadError(e?.response?.data?.message ?? e?.message ?? 'Upload failed')
    } finally {
      setUploading(false)
    }
  }

  const onSubmit = handleSubmit(async (values) => {
    setRunning(true)
    setError(null)
    setResult(null)
    try {
      const res = await runMatching({ jobId: values.jobId, resumeId: values.resumeId })
      setResult(res.match)
    } catch (e: any) {
      setError(e?.response?.data?.message ?? e?.message ?? 'Matching failed')
    } finally {
      setRunning(false)
    }
  })

  return (
    <div className="min-h-screen">
      <div className="mx-auto max-w-5xl p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold">AI Resume Matching</h1>
            <p className="mt-1 text-sm text-white/60">Upload a resume and match it against a selected job.</p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/dashboard')}
            className="rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-sm text-white/80 hover:bg-white/10"
          >
            Back to Dashboard
          </button>
        </div>

        <div className="mt-6 grid gap-4 lg:grid-cols-2">
          <div className="rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur">
            <h2 className="text-base font-semibold">1) Upload Resume</h2>
            <p className="mt-1 text-sm text-white/60">PDF or DOCX. Max 5MB.</p>

            <label
              className="mt-4 block rounded-2xl border-2 border-dashed border-white/15 bg-white/5 p-6 cursor-pointer hover:bg-white/10 transition"
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault()
                const file = e.dataTransfer.files?.[0]
                if (file) onUpload(file)
              }}
            >
              <input
                className="hidden"
                type="file"
                accept=".pdf,.doc,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                disabled={uploading}
                onChange={(e) => {
                  const file = e.target.files?.[0]
                  if (file) onUpload(file)
                }}
              />

              <div className="flex items-center justify-center">
                <div className="text-center">
                  <div className="text-sm text-white/80">
                    {uploading ? 'Uploading…' : 'Drag & drop or click to upload'}
                  </div>
                  <div className="mt-2 text-xs text-white/50">Only the file is sent to the AI service for parsing.</div>
                </div>
              </div>
            </label>

            {uploadError && (
              <div className="mt-3 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-100 p-3 text-sm">
                {uploadError}
              </div>
            )}

            {selectedResume && (
              <div className="mt-4 rounded-xl border border-white/10 bg-white/5 p-4">
                <div className="text-sm text-white/80">Extracted skills</div>
                <div className="mt-3 flex flex-wrap gap-2">
                  {(selectedResume.skills ?? []).slice(0, 10).map((s) => (
                    <span key={s} className="rounded-full bg-white/10 px-3 py-1 text-xs text-white/70">
                      {s}
                    </span>
                  ))}
                  {(selectedResume.skills ?? []).length > 10 && (
                    <span className="rounded-full bg-white/10 px-3 py-1 text-xs text-white/50">+ more</span>
                  )}
                </div>
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur">
            <h2 className="text-base font-semibold">2) Run Matching</h2>
            <p className="mt-1 text-sm text-white/60">Choose job + uploaded resume.</p>

            <form onSubmit={onSubmit} className="mt-4 space-y-4">
              <div>
                <label className="block text-sm text-white/80 mb-1">Job</label>
                <select
                  {...register('jobId', { required: true })}
                  className="w-full rounded-xl px-4 py-3 bg-white/5 border border-white/10 outline-none text-white"
                  defaultValue=""
                  disabled={jobsLoading}
                >
                  <option value="" disabled>
                    {jobsLoading ? 'Loading jobs…' : 'Select a job'}
                  </option>
                  {jobs.map((j) => (
                    <option key={String(j._id ?? j.id)} value={String(j._id ?? j.id)}>
                      {j.title} • {j.company}
                    </option>
                  ))}
                </select>
                {jobsError && <p className="mt-2 text-xs text-rose-200">{jobsError}</p>}
              </div>

              <div>
                <label className="block text-sm text-white/80 mb-1">Resume</label>
                <input
                  {...register('resumeId', { required: true })}
                  type="text"
                  readOnly
                  className="w-full rounded-xl px-4 py-3 bg-white/5 border border-white/10 outline-none text-white"
                  value={selectedResume?.id ?? ''}
                />
                <p className="mt-2 text-xs text-white/50">
                  Upload a resume first.
                </p>
              </div>

              {error && (
                <div className="rounded-xl p-3 bg-rose-500/15 border border-rose-500/30 text-rose-100 text-sm">{error}</div>
              )}

              <motion.button
                whileTap={{ scale: 0.99 }}
                disabled={!canSubmit || running}
                type="submit"
                className="w-full rounded-xl px-4 py-3 bg-gradient-to-r from-emerald-400 to-cyan-400 text-black font-semibold shadow-lg disabled:opacity-60"
              >
                {running ? 'Matching…' : 'Run Matching'}
              </motion.button>
            </form>

            {result && (
              <div className="mt-5">
                <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <div className="text-sm text-white/60">Match score</div>
                      <div className="text-3xl font-bold text-white">{Math.round(result.matchScore)}%</div>
                    </div>
                    <div className="text-right">
                      <div className="text-xs text-white/60">Top recommended</div>
                      <div className="text-sm text-white/80">{(result.recommendedSkills ?? []).slice(0, 3).join(', ') || '—'}</div>
                    </div>
                  </div>

                  <div className="mt-4">
                    <h3 className="text-sm font-semibold">Categorized Recommendations</h3>
                    <div className="mt-3 grid gap-3 sm:grid-cols-2">
                      <CategoryCard title="Strongly Recommended" items={result.categorizedSkills?.stronglyRecommended ?? []} tone="emerald" />
                      <CategoryCard title="Recommended" items={result.categorizedSkills?.recommended ?? []} tone="cyan" />
                      <CategoryCard title="Consider" items={result.categorizedSkills?.consider ?? []} tone="amber" />
                      <CategoryCard title="Not Recommended" items={result.categorizedSkills?.notRecommended ?? []} tone="rose" />
                    </div>

                    <div className="mt-4">
                      <div className="text-sm font-semibold">Missing Skills</div>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {(result.missingSkills ?? []).slice(0, 12).map((s: string) => (
                          <span key={s} className="rounded-full bg-rose-500/15 border border-rose-500/25 px-3 py-1 text-xs text-rose-100">
                            {s}
                          </span>
                        ))}
                        {(result.missingSkills ?? []).length === 0 && (
                          <span className="text-sm text-white/60">No missing skills detected.</span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

function CategoryCard({
  title,
  items,
  tone
}: {
  title: string
  items: string[]
  tone: 'emerald' | 'cyan' | 'amber' | 'rose'
}) {
  const toneClass =
    tone === 'emerald'
      ? 'bg-emerald-500/15 border-emerald-500/25 text-emerald-100'
      : tone === 'cyan'
        ? 'bg-cyan-500/15 border-cyan-500/25 text-cyan-100'
        : tone === 'amber'
          ? 'bg-amber-500/15 border-amber-500/25 text-amber-100'
          : 'bg-rose-500/15 border-rose-500/25 text-rose-100'

  return (
    <div className={`rounded-2xl border ${toneClass} p-3`}>
      <div className="text-xs font-semibold">{title}</div>
      <div className="mt-2 flex flex-wrap gap-2">
        {(items ?? []).slice(0, 6).map((s) => (
          <span key={s} className="rounded-full bg-white/10 px-3 py-1 text-xs">
            {s}
          </span>
        ))}
        {(items ?? []).length === 0 && <span className="text-xs text-white/60">—</span>}
      </div>
    </div>
  )
}

