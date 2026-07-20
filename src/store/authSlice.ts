import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit'
import { api } from '../api/client'

type RejectValue = string


export type AuthRole = 'admin' | 'recruiter'

export interface AuthUser {
  id: string
  email: string
  role: AuthRole
}

interface AuthState {
  token: string | null
  user: AuthUser | null
  status: 'idle' | 'loading' | 'succeeded' | 'failed'
  error: string | null
}

const initialState: AuthState = {
  token: localStorage.getItem('auth_token'),
  user: null,
  status: 'idle',
  error: null
}

export const login = createAsyncThunk(
  'auth/login',
  async (
    args: {
      email: string
      password: string
      role: AuthRole
    },
    { rejectWithValue }
  ) => {
    try {
      const res = await api.post('/api/auth/login', args)
      return res.data as { token: string; user: AuthUser }
    } catch (err: any) {
      return rejectWithValue(err?.response?.data?.message ?? err?.message ?? 'Login failed')
    }
  }
)

export const fetchMe = createAsyncThunk('auth/me', async (_, { rejectWithValue }) => {
  try {
    const res = await api.get('/api/me')
    return res.data as { user: AuthUser }
  } catch (err: any) {
    return rejectWithValue(err?.response?.data?.message ?? err?.message ?? 'Fetch failed')
  }
})

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    logout(state) {
      state.token = null
      state.user = null
      localStorage.removeItem('auth_token')
    },
    setToken(state, action: PayloadAction<string | null>) {
      state.token = action.payload
      if (action.payload) localStorage.setItem('auth_token', action.payload)
      else localStorage.removeItem('auth_token')
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(login.pending, (state) => {
        state.status = 'loading'
        state.error = null
      })
      .addCase(login.fulfilled, (state, action) => {
        state.status = 'succeeded'
        state.token = action.payload.token
        state.user = action.payload.user
        localStorage.setItem('auth_token', action.payload.token)
      })
      .addCase(login.rejected, (state, action) => {
        state.status = 'failed'
        state.error = String(action.payload ?? 'Login failed')
      })
      .addCase(fetchMe.fulfilled, (state, action) => {
        state.user = action.payload.user
      })
  }
})

export const { logout, setToken } = authSlice.actions
export default authSlice.reducer

