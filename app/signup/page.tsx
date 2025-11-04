"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import Link from "next/link"

const SKIN_TYPES = ["kering", "berminyak", "kombinasi", "sensitif", "normal"] as const
const CONCERNS = ["jerawat", "penuaan", "kusam", "hiperpigmentasi", "kemerahan"] as const

export default function SignupPage() {
  const router = useRouter()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [name, setName] = useState("")

  const [skinType, setSkinType] = useState<(typeof SKIN_TYPES)[number]>("normal")
  const [concerns, setConcerns] = useState<string[]>([])
  const [fragranceSensitive, setFragranceSensitive] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const toggleConcern = (c: string) => {
    setConcerns((prev) => (prev.includes(c) ? prev.filter((x) => x !== c) : [...prev, c]))
  }

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setLoading(true)
    try {
      // Fake "create account" locally
      const user = { id: `${Date.now()}`, name: name || "Pengguna", email }
      localStorage.setItem("gm_user", JSON.stringify(user))
      const skinProfile = {
        skinType,
        sensitivity: fragranceSensitive ? "tinggi" : "sedang",
        goals: concerns.includes("jerawat")
          ? ["anti-jerawat"]
          : concerns.includes("penuaan")
            ? ["anti-aging"]
            : concerns.includes("kusam")
              ? ["mencerahkan"]
              : ["hidrasi"],
      }
      localStorage.setItem("gm_skin_profile", JSON.stringify(skinProfile))
      router.push("/profil")
    } catch (err: any) {
      setError(err?.message || "Terjadi kesalahan")
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="container max-w-xl mx-auto py-10">
      <h1 className="text-2xl font-semibold mb-6">Daftar Akun</h1>
      <form onSubmit={onSubmit} className="grid gap-4">
        <Input placeholder="Nama" value={name} onChange={(e) => setName(e.target.value)} />
        <Input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        <Input
          type="password"
          placeholder="Kata Sandi"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        <div className="space-y-2">
          <Label className="font-medium">Tipe Kulit</Label>
          <RadioGroup value={skinType} onValueChange={(v) => setSkinType(v as any)} className="grid grid-cols-2 gap-2">
            {SKIN_TYPES.map((t) => (
              <div key={t} className="flex items-center space-x-2 border rounded-md p-2">
                <RadioGroupItem id={`st-${t}`} value={t} />
                <Label htmlFor={`st-${t}`} className="capitalize">
                  {t}
                </Label>
              </div>
            ))}
          </RadioGroup>
        </div>

        <div className="space-y-2">
          <Label className="font-medium">Kekhawatiran Kulit</Label>
          <div className="grid grid-cols-2 gap-2">
            {CONCERNS.map((c) => (
              <label key={c} className="flex items-center gap-2 border rounded-md p-2">
                <Checkbox checked={concerns.includes(c)} onCheckedChange={() => toggleConcern(c)} />
                <span className="capitalize">{c}</span>
              </label>
            ))}
          </div>
        </div>

        <label className="flex items-center gap-2">
          <Checkbox checked={fragranceSensitive} onCheckedChange={(v) => setFragranceSensitive(!!v)} />
          <span>Sensitif terhadap pewangi</span>
        </label>

        {error && <div className="text-sm text-destructive">{error}</div>}
        <Button type="submit" disabled={loading}>
          {loading ? "Memproses..." : "Daftar"}
        </Button>

        <p className="text-sm text-muted-foreground">
          Sudah punya akun?{" "}
          <Link className="underline" href="/login">
            Masuk
          </Link>
        </p>
      </form>
    </main>
  )
}
