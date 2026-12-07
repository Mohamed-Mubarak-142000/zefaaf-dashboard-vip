import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export type Role = 'support' | 'member'

export interface SessionUser {
  id: string
  name: string
  email: string
  role: Role
}

interface SessionState {
  token: string | null
  user: SessionUser | null
  signIn: (token: string, user: SessionUser) => void
  signOut: () => void
}

export const useSessionStore = create<SessionState>()(
  persist(
    (set) => ({
      token: null,
      user: null,
      signIn: (token, user) => set({ token, user }),
      signOut: () => set({ token: null, user: null }),
    }),
    { name: 'zefaaf-dashboard-vip-session' },
  ),
)
