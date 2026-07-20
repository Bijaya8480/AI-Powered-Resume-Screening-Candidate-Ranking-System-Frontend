import axios from 'axios'
import { api } from './client'

export interface ResumeExtracted {
  name?: string
  email?: string
  mobile?: string
  skills?: string[]
  education?: string[]
  experience?: string[]
  certifications?: string[]
}

export interface UploadResumeResponse {
  id: string
  extracted: ResumeExtracted
}

export async function uploadResume(file: File): Promise<UploadResumeResponse> {
  const form = new FormData()
  form.append('file', file)

  // api baseURL + interceptor authorization
  const res = await api.post('/api/resumes/upload', form, {
    headers: {
      // axios can infer headers for browser FormData, but we set it defensively
      ...(form.getHeaders ? (form as any).getHeaders() : {})
    },
    maxBodyLength: Infinity,
    maxContentLength: Infinity
  })

  return res.data as UploadResumeResponse
}

export interface RunMatchingPayload {
  jobId: string
  resumeId: string
}

export interface RunMatchResponse {
  match: {
    jobId: string
    resumeId: string
    matchScore: number
    recommendedSkills: string[]
    missingSkills: string[]
    categorizedSkills: {
      stronglyRecommended: string[]
      recommended: string[]
      consider: string[]
      notRecommended: string[]
    }
  }
}

export async function runMatching(payload: RunMatchingPayload): Promise<RunMatchResponse> {
  const res = await api.post('/api/matches/run', payload)
  return res.data as RunMatchResponse
}

export interface RankedMatch {
  rankPosition: number
  match: {
    resumeId: string
    matchScore: number
    recommendedSkills: string[]
    missingSkills: string[]
    categorizedSkills: {
      stronglyRecommended: string[]
      recommended: string[]
      consider: string[]
      notRecommended: string[]
    }
  }
}

export async function listMatchesForJob(jobId: string): Promise<{ matches: RankedMatch[] }> {
  const res = await api.get(`/api/matches/job/${jobId}`)
  return res.data as { matches: RankedMatch[] }
}

