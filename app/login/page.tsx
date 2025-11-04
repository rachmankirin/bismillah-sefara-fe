"use client"

import { useRouter } from "next/navigation"

export default function LoginPage() {
  const router = useRouter()
  function login() {
    const user = { id: "1", name: "Pengguna" }
    localStorage.setItem("gm_user", JSON.stringify(user))
    router.push("/")
  }
  return (
    <div className="mx-auto max-w-md px-4 py-12">
      <div className="rounded-xl border border-border p-6 bg-card">
        <h1 className="text-xl font-semibold mb-2">Masuk</h1>
        <p className="text-sm opacity-80 mb-6">Contoh login sederhana (simulasi).</p>
        <button onClick={login} className="rounded-full bg-primary text-primary-foreground px-4 py-2 w-full">
          Masuk
        </button>
        <p className="mt-4 text-sm text-muted-foreground">
          Belum punya akun?{" "}
          <a href="/signup" className="underline">
            Daftar
          </a>
        </p>
      </div>
    </div>
  )
}
