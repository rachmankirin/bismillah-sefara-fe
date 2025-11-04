"use client"

import { computeMatchScore } from "@/lib/match"
import { useSWRLocalStorage } from "@/lib/swr-local"
import Link from "next/link"
import { MatchScoreCircle } from "@/components/match-score"

export function ProductMatchPanel({ product }: { product: any }) {
  const { data: user } = useSWRLocalStorage("gm_user", null)
  const { data: profile } = useSWRLocalStorage("gm_skin_profile", null)
  const score = user && profile ? computeMatchScore(product, profile) : null

  return (
    <div className="rounded-xl border border-border p-4 bg-muted/50">
      <div className="flex items-center justify-between mb-3">
        <div className="font-medium">Skor Kecocokan</div>
        <Link href="/profil-kulit" className="text-sm underline">
          Ubah profil
        </Link>
      </div>
      {typeof score === "number" ? (
        <div className="flex items-center gap-4">
          <MatchScoreCircle score={Math.round(score)} />
          <div className="text-sm">
            <div className="font-medium">{Math.round(score)}% cocok</div>
            <div className="text-muted-foreground">Semakin tinggi semakin cocok</div>
          </div>
        </div>
      ) : (
        <div className="text-sm opacity-80">
          {user ? (
            <>
              Isi{" "}
              <Link href="/profil-kulit" className="underline">
                profil kulit
              </Link>{" "}
              untuk melihat skor personal.
            </>
          ) : (
            <>
              Masuk untuk melihat skor.{" "}
              <Link href="/login" className="underline">
                Login
              </Link>
            </>
          )}
        </div>
      )}
    </div>
  )
}
