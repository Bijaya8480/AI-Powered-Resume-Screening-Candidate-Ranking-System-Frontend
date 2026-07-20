import React from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import LoginPage from './pages/LoginPage'
import SignUpPage from './pages/SignUpPage'
import DashboardPage from './pages/DashboardPage'

import JobsListPage from './pages/JobsListPage'
import JobEditorPage from './pages/JobEditorPage'
import MatchingPage from './pages/MatchingPage'
import CandidatesForJobPage from './pages/CandidatesForJobPage'
import ForgotPasswordPage from './pages/ForgotPasswordPage'


export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/signup" element={<SignUpPage />} />
      <Route path="/forgot" element={<ForgotPasswordPage />} />
      <Route path="/dashboard" element={<DashboardPage />} />

      <Route path="/jobs" element={<JobsListPage />} />
      <Route path="/jobs/new" element={<JobEditorPage />} />
      <Route path="/jobs/:id" element={<JobEditorPage />} />
      <Route path="/ai-matching" element={<MatchingPage />} />
      <Route path="/jobs/:jobId/candidates" element={<CandidatesForJobPage />} />
    </Routes>
  )
}




