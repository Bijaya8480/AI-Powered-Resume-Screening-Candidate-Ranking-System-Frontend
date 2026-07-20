import { api } from './client'

export interface Job {
  _id?: string
  id?: string
  createdBy?: string
  title: string
  company: string
  location?: string
  jobType?: string
  description: string
  skills: string[]
  createdAt?: string
  updatedAt?: string
}

export async function createJob(payload: {
  title: string
  company: string
  location?: string
  jobType?: string
  description: string
  skills: string[]
}) {
  const res = await api.post('/api/jobs', payload)
  return res.data
}

export async function updateJob(id: string, payload: Partial<Job> & { skills: string[] }) {
  const res = await api.put(`/api/jobs/${id}`, payload)
  return res.data
}

export async function deleteJob(id: string) {
  const res = await api.delete(`/api/jobs/${id}`)
  return res.data
}

export async function getJob(id: string) {
  const res = await api.get(`/api/jobs/${id}`)
  return res.data as { job: Job }
}

export async function listJobs() {
  const res = await api.get('/api/jobs')
  return res.data as { jobs: Job[] }
}


