"use client"

import type React from "react"
import { createContext, useContext, useEffect, useMemo, useState } from "react"

export type SkinType = "kering" | "berminyak" | "kombinasi" | "sensitif" | "normal"
export type SkinConcern = "jerawat" | "penuaan" | "kusam" | "hiperpigmentasi" | "kemerahan"
export type UserRole = "user" | "admin"

export type SkinPreferences = {
  skinType: SkinType
  concerns: SkinConcern[]
  fragranceSensitive: boolean
}

export type User = {
  id: string
  email: string
  name?: string
  role: UserRole
  prefs?: SkinPreferences
}

type AuthContextType = {
  user: User | null
  loading: boolean
  token: string | null
  signup: (data: { email: string; password: string; name?: string; prefs: SkinPreferences }) => Promise<void>
  login: (data: { email: string; password: string }) => Promise<void>
  adminLogin: (password: string) => Promise<void>
  logout: () => void
  updateProfile: (data: Partial<{ name: string; prefs: SkinPreferences }>) => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

const LS_KEY = "glowmall:token"
const API_BASE_URL = "/api"

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [token, setToken] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const initAuth = async () => {
      try {
        const savedToken = localStorage.getItem(LS_KEY)
        if (savedToken) {
          setToken(savedToken)
          // Verify token by fetching current user
          const response = await fetch(`${API_BASE_URL}/auth/me`, {
            headers: {
              Authorization: `Bearer ${savedToken}`,
            },
          })
          if (response.ok) {
            const userData = await response.json()
            setUser(userData.data)
          } else {
            // Token is invalid, clear it
            localStorage.removeItem(LS_KEY)
            setToken(null)
          }
        }
      } catch (error) {
        console.error("Auth initialization error:", error)
        localStorage.removeItem(LS_KEY)
        setToken(null)
      } finally {
        setLoading(false)
      }
    }

    initAuth()
  }, [])

  useEffect(() => {
    if (!loading) {
      if (token) {
        localStorage.setItem(LS_KEY, token)
      } else {
        localStorage.removeItem(LS_KEY)
      }
    }
  }, [token, loading])

  const api = useMemo<AuthContextType>(
    () => ({
      user,
      loading,
      token,
      signup: async ({ email, password, name, prefs }) => {
        const response = await fetch(`${API_BASE_URL}/auth/signup`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email,
            password,
            name,
            skin_type: prefs.skinType,
            sensitivity: "sedang",
            skin_goals: prefs.concerns.join(","),
          }),
        })

        if (!response.ok) {
          const error = await response.json()
          throw new Error(error.message || "Signup failed")
        }

        const data = await response.json()
        setToken(data.token)
        setUser({
          id: data.user.id,
          email: data.user.email,
          name: data.user.name,
          role: data.user.role,
          prefs,
        })
      },
      login: async ({ email, password }) => {
        const response = await fetch(`${API_BASE_URL}/auth/login`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, password }),
        })

        if (!response.ok) {
          const error = await response.json()
          throw new Error(error.message || "Login failed")
        }

        const data = await response.json()
        setToken(data.token)
        setUser({
          id: data.user.id,
          email: data.user.email,
          name: data.user.name,
          role: data.user.role,
        })
      },
      adminLogin: async (password: string) => {
        const response = await fetch(`${API_BASE_URL}/auth/admin-login`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ password }),
        })

        if (!response.ok) {
          const error = await response.json()
          throw new Error(error.message || "Admin login failed")
        }

        const data = await response.json()
        setToken(data.token)
        setUser({
          id: data.user.id,
          email: data.user.email,
          name: data.user.name,
          role: data.user.role,
        })
      },
      logout: async () => {
        if (token) {
          try {
            await fetch(`${API_BASE_URL}/auth/logout`, {
              method: "POST",
              headers: {
                Authorization: `Bearer ${token}`,
              },
            })
          } catch (error) {
            console.error("Logout error:", error)
          }
        }
        setUser(null)
        setToken(null)
      },
      updateProfile: async (data) => {
        if (!user || !token) return

        try {
          const response = await fetch(`${API_BASE_URL}/users/${user.id}`, {
            method: "PUT",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({
              name: data.name,
              skin_type: data.prefs?.skinType,
              sensitivity: "sedang",
              skin_goals: data.prefs?.concerns.join(","),
            }),
          })

          if (response.ok) {
            const updatedUser = await response.json()
            setUser({
              ...user,
              name: updatedUser.data.name,
              prefs: data.prefs,
            })
          }
        } catch (error) {
          console.error("Update profile error:", error)
        }
      },
    }),
    [user, loading, token],
  )

  return <AuthContext.Provider value={api}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error("useAuth must be used within AuthProvider")
  return ctx
}
