import React, { useEffect, useMemo, useState } from 'react'
import { useForm } from 'react-hook-form'
import { useNavigate, useParams } from 'react-router-dom'
import type { Job } from '../api/jobs'
import { createJob, getJob, updateJob } from '../api/jobs'



type FormValues = {
  title: string
  company: string
  location?: string
  jobType?: string
  description: string
  skills: string
}

export default function JobEditorPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const isEdit = useMemo(() => Boolean(id), [id])

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting }
  } = useForm<FormValues>({
    defaultValues: {
      title: '',
      company: '',
      location: '',
      jobType: '',
      description: '',
      skills: ''
    }
  })

  const [loading, setLoading] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)

  useEffect(() => {
    if (!isEdit) return
    ;(async () => {
      setLoading(true)
      try {
        // Minimal: we don’t have a GET /api/jobs/:id yet; load all and find.
        const res = await listJobs()
        const job = (res.jobs ?? []).find((j) => String(j._id ?? j.id) === String(id))
        if (!job) return
        reset({
          title: job.title ?? '',
          company: job.company ?? '',
          location: job.location ?? '',
          jobType: job.jobType ?? '',
          description: job.description ?? '',
          skills: (job.skills ?? []).join(', ')
        })
      } finally {
        setLoading(false)
      }
    })()
  }, [id, isEdit, reset])

  const onSubmit = handleSubmit(async (values) => {
    setSubmitError(null)
    const skills = values.skills
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)

    try {
      if (!isEdit) {
        await createJob({
          title: values.title,
          company: values.company,
          location: values.location,
          jobType: values.jobType,
          description: values.description,
          skills
        })
      } else {
        await updateJob(String(id), {
          title: values.title,
          company: values.company,
          location: values.location,
          jobType: values.jobType,
          description: values.description,
          skills
        })
      }
      navigate('/jobs')
    } catch (e: any) {
      setSubmitError(e?.response?.data?.message ?? e?.message ?? 'Save failed')
    }
  })

  return (
    <div className="min-h-screen">
      <div className="mx-auto max-w-3xl p-6">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold">{isEdit ? 'Edit Job' : 'New Job'}</h1>
            <p className="mt-1 text-sm text-white/60">Provide role details and required skills.</p>
          </div>

          <button
            type="button"
            onClick={() => navigate('/jobs')}
            className="rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-sm text-white/80 hover:bg-white/10"
          >
            Back
          </button>
        </div>

        <div className="mt-6 rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur">
          {loading && <div className="text-white/60 text-sm">Loading job…</div>}

          <form onSubmit={onSubmit} className="space-y-4">
            <div>
              <label className="block text-sm text-white/80 mb-1">Title</label>
              <input
                {...register('title', { required: true })}
                className="w-full rounded-xl px-4 py-3 bg-white/5 border border-white/10 outline-none text-white"
                placeholder="Frontend Engineer"
              />
              {errors.title && <p className="mt-1 text-xs text-rose-200">Title is required</p>}
            </div>

            <div>
              <label className="block text-sm text-white/80 mb-1">Company</label>
              <input
                {...register('company', { required: true })}
                className="w-full rounded-xl px-4 py-3 bg-white/5 border border-white/10 outline-none text-white"
                placeholder="Acme Inc"
              />
              {errors.company && <p className="mt-1 text-xs text-rose-200">Company is required</p>}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-sm text-white/80 mb-1">Location</label>
                <input
                  {...register('location')}
                  className="w-full rounded-xl px-4 py-3 bg-white/5 border border-white/10 outline-none text-white"
                  placeholder="Remote"
                />
              </div>
              <div>
                <label className="block text-sm text-white/80 mb-1">Job Type</label>
                <input
                  {...register('jobType')}
                  className="w-full rounded-xl px-4 py-3 bg-white/5 border border-white/10 outline-none text-white"
                  placeholder="Full-time"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm text-white/80 mb-1">Description</label>
              <textarea
                {...register('description', { required: true })}
                className="w-full min-h-[120px] rounded-xl px-4 py-3 bg-white/5 border border-white/10 outline-none text-white"
                placeholder="Role responsibilities and requirements…"
              />
              {errors.description && <p className="mt-1 text-xs text-rose-200">Description is required</p>}
            </div>

            <div>
              <label className="block text-sm text-white/80 mb-1">Skills (comma-separated)</label>
              <input
                {...register('skills')}
                className="w-full rounded-xl px-4 py-3 bg-white/5 border border-white/10 outline-none text-white"
                placeholder="React, TypeScript, Node.js"
              />
            </div>

            {submitError && (
              <div className="rounded-xl p-3 bg-rose-500/15 border border-rose-500/30 text-rose-100 text-sm">
                {submitError}
              </div>
            )}

            <button
              disabled={isSubmitting}
              type="submit"
              className="w-full rounded-xl px-4 py-3 bg-gradient-to-r from-emerald-400 to-cyan-400 text-black font-semibold shadow-lg disabled:opacity-60"
            >
              {isSubmitting ? 'Saving…' : isEdit ? 'Save Changes' : 'Create Job'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}

