"use client"

import { useSWRLocalStorage } from "@/lib/swr-local"
import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"

const skinTypes = ["kering", "normal", "kombinasi", "berminyak"] as const
const sensitivities = ["rendah", "sedang", "tinggi"] as const
const goals = ["hidrasi", "mencerahkan", "anti-jerawat", "anti-aging"] as const

export default function ProfilKulitPage() {
  const router = useRouter()
  const { data: saved } = useSWRLocalStorage("gm_skin_profile", null)
  const [skinType, setSkinType] = useState<(typeof skinTypes)[number]>("normal")
  const [sensitivity, setSensitivity] = useState<(typeof sensitivities)[number]>("sedang")
  const [selectedGoals, setSelectedGoals] = useState<string[]>([])

  useEffect(() => {
    if (saved) {
      setSkinType(saved.skinType || "normal")
      setSensitivity(saved.sensitivity || "sedang")
      setSelectedGoals(saved.goals || [])
    }
  }, [saved])

  function toggleGoal(g: string) {
    setSelectedGoals((prev) => (prev.includes(g) ? prev.filter((x) => x !== g) : [...prev, g]))
  }
  function save() {
    const profile = { skinType, sensitivity, goals: selectedGoals }
    localStorage.setItem("gm_skin_profile", JSON.stringify(profile))
    router.push("/produk")
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <h1 className="text-2xl font-semibold mb-6">Profil Kulit</h1>

      <div className="rounded-xl border border-border bg-card p-6 space-y-6">
        <div>
          <h2 className="font-medium mb-2">Tipe Kulit</h2>
          <div className="flex flex-wrap gap-2">
            {skinTypes.map((t) => (
              <button
                key={t}
                onClick={() => setSkinType(t)}
                className={`px-3 py-1.5 rounded-full border border-border ${skinType === t ? "bg-primary text-primary-foreground border-transparent" : "bg-muted"}`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        <div>
          <h2 className="font-medium mb-2">Sensitivitas</h2>
          <div className="flex flex-wrap gap-2">
            {sensitivities.map((t) => (
              <button
                key={t}
                onClick={() => setSensitivity(t)}
                className={`px-3 py-1.5 rounded-full border border-border ${sensitivity === t ? "bg-primary text-primary-foreground border-transparent" : "bg-muted"}`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        <div>
          <h2 className="font-medium mb-2">Tujuan Perawatan</h2>
          <div className="flex flex-wrap gap-2">
            {goals.map((g) => (
              <button
                key={g}
                onClick={() => toggleGoal(g)}
                className={`px-3 py-1.5 rounded-full border border-border ${selectedGoals.includes(g) ? "bg-primary text-primary-foreground border-transparent" : "bg-muted"}`}
              >
                {g}
              </button>
            ))}
          </div>
        </div>

        <button onClick={save} className="rounded-full bg-primary text-primary-foreground px-4 py-2">
          Simpan & Lihat Rekomendasi
        </button>
      </div>
    </div>
  )
}
