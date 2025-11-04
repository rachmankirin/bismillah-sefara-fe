"use client"

import { useRouter } from "next/navigation"

export default function ProfilPage() {
  const router = useRouter()
  const raw = typeof window !== "undefined" ? localStorage.getItem("gm_user") : null
  const user = raw ? JSON.parse(raw) : null

  function logout() {
    localStorage.removeItem("gm_user")
    router.push("/")
  }

  return (
    <div className="mx-auto max-w-md px-4 py-12">
      <div className="rounded-xl border border-border p-6 bg-card">
        <h1 className="text-xl font-semibold mb-3">Profil</h1>
        {user ? (
          <>
            <div className="flex items-center gap-3 mb-6">
              <img src="/placeholder-user.jpg" alt="Avatar" className="h-10 w-10 rounded-full border border-border" />
              <div>
                <p className="font-medium">{user.name}</p>
                <p className="text-sm opacity-70">ID: {user.id}</p>
              </div>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => router.push("/profil-kulit")}
                className="rounded-full border border-border px-4 py-2"
              >
                Profil Kulit
              </button>
              <button onClick={logout} className="rounded-full bg-primary text-primary-foreground px-4 py-2">
                Keluar
              </button>
            </div>
          </>
        ) : (
          <>
            <p className="opacity-80 mb-6">Kamu belum masuk.</p>
            <button
              onClick={() => router.push("/login")}
              className="rounded-full bg-primary text-primary-foreground px-4 py-2"
            >
              Masuk
            </button>
          </>
        )}
      </div>
    </div>
  )
}
