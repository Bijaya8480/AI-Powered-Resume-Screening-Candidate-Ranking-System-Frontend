import { api } from './client'

export interface DashboardSummary {
  totalJobs: number
  totalCandidates: number
  recommendedCandidates: number
  averageMatchScore: number
}

export interface HiringTrendPoint {
  date: string
  count: number
}

export interface DashboardTrends {
  hiringTrend: HiringTrendPoint[]
}

export interface SkillCount {
  skill: string
  count: number
}

export interface DashboardSkillDistribution {
  skillDistribution: SkillCount[]
}

export interface TopSkillsResponse {
  topSkills: SkillCount[]
}

export async function getDashboardSummary() {
  const res = await api.get('/api/dashboard/summary')
  return res.data as DashboardSummary
}

export async function getDashboardTrends() {
  const res = await api.get('/api/dashboard/trends')
  return res.data as DashboardTrends
}

export async function getSkillDistribution() {
  const res = await api.get('/api/dashboard/skill-distribution')
  return res.data as DashboardSkillDistribution
}

export async function getTopSkills() {
  const res = await api.get('/api/dashboard/top-skills')
  return res.data as TopSkillsResponse
}

