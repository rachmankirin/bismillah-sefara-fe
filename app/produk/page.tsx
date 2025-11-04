"use client"

import { useMemo, useRef, useEffect } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { products, categories } from "@/lib/data"
import { ProductCard } from "@/components/product-card"
import { useSWRLocalStorage } from "@/lib/swr-local"
import { computeMatchScore } from "@/lib/match"
import { Search, SlidersHorizontal } from "lucide-react"
import Link from "next/link"
import { cn } from "@/lib/utils"

type SortKey = "relevan" | "harga-asc" | "harga-desc" | "skor-desc" | "skor-asc"
const PER_PAGE = 12

export default function ProdukPage() {
  const router = useRouter()
  const params = useSearchParams()
  const openSearch = params.get("openSearch") === "1"
  const kategoriParam = params.get("kategori") || "semua"
  const qParam = params.get("q") || ""
  const sortParam = (params.get("sort") as SortKey) || "relevan"
  const pageParam = Math.max(1, Number(params.get("page") || 1))

  const inputRef = useRef<HTMLInputElement>(null)
  useEffect(() => {
    if (openSearch && inputRef.current) inputRef.current.focus()
  }, [openSearch])

  const { data: profile } = useSWRLocalStorage("gm_skin_profile", null)

  const kategoriList = [{ slug: "semua", name: "Semua" }, ...categories]

  const filtered = useMemo(() => {
    let list = products
    if (kategoriParam !== "semua") {
      list = list.filter((p) => p.category === kategoriParam)
    }
    if (qParam) {
      const q = qParam.toLowerCase()
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.tags.some((t) => t.toLowerCase().includes(q)) ||
          (p.brand || "").toLowerCase().includes(q),
      )
    }
    return list
  }, [kategoriParam, qParam])

  const withMatch = useMemo(() => {
    return filtered.map((p) => {
      const match = computeMatchScore(p, profile || undefined)
      return { p, match }
    })
  }, [filtered, profile])

  const sorted = useMemo(() => {
    const arr = [...withMatch]
    if (sortParam === "harga-asc") {
      arr.sort((a, b) => (a.p.price || 0) - (b.p.price || 0))
    } else if (sortParam === "harga-desc") {
      arr.sort((a, b) => (b.p.price || 0) - (a.p.price || 0))
    } else if (sortParam === "skor-desc") {
      arr.sort((a, b) => (b.match ?? -1) - (a.match ?? -1))
    } else if (sortParam === "skor-asc") {
      arr.sort((a, b) => (a.match ?? 101) - (b.match ?? 101))
    }
    return arr
  }, [withMatch, sortParam])

  const total = sorted.length
  const totalPages = Math.max(1, Math.ceil(total / PER_PAGE))
  const page = Math.min(pageParam, totalPages)
  const start = (page - 1) * PER_PAGE
  const current = sorted.slice(start, start + PER_PAGE)

  function onSearchChange(v: string) {
    const sp = new URLSearchParams(params as any)
    if (v) sp.set("q", v)
    else sp.delete("q")
    sp.delete("page") // reset pagination on search
    router.push(`/produk?${sp.toString()}`)
  }
  function onPickKategori(slug: string) {
    const sp = new URLSearchParams(params as any)
    if (slug && slug !== "semua") sp.set("kategori", slug)
    else sp.delete("kategori")
    sp.delete("page") // reset pagination on filter
    router.push(`/produk?${sp.toString()}`)
  }
  function onPickSort(sort: SortKey) {
    const sp = new URLSearchParams(params as any)
    if (sort && sort !== "relevan") sp.set("sort", sort)
    else sp.delete("sort")
    sp.delete("page") // reset pagination on sort
    router.push(`/produk?${sp.toString()}`)
  }
  function goPage(n: number) {
    const sp = new URLSearchParams(params as any)
    sp.set("page", String(Math.max(1, n)))
    router.push(`/produk?${sp.toString()}`)
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      {/* Search + sort */}
      <div className="rounded-full border border-border bg-card p-1 flex items-center gap-2 shadow-sm sticky top-[72px] z-40">
        <Search className="h-5 w-5 mx-2 opacity-70" />
        <input
          ref={inputRef}
          defaultValue={qParam}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Cari produk, bahan, atau nama brand"
          className="flex-1 bg-transparent outline-none text-sm"
          aria-label="Pencarian produk"
        />
        <select
          aria-label="Urutkan"
          value={sortParam}
          onChange={(e) => onPickSort(e.target.value as SortKey)}
          className="text-xs rounded-full border border-border bg-background px-2 py-1 mr-1"
        >
          <option value="relevan">Relevan</option>
          <option value="harga-asc">Harga termurah</option>
          <option value="harga-desc">Harga termahal</option>
          <option value="skor-desc">Skin Score tertinggi</option>
          <option value="skor-asc">Skin Score terendah</option>
        </select>

        <Link
          href="/profil-kulit"
          className="rounded-full bg-muted px-3 py-1.5 text-xs hover:bg-primary hover:text-primary-foreground transition inline-flex items-center gap-1"
        >
          <SlidersHorizontal className="h-4 w-4" /> Profil Kulit
        </Link>
      </div>

      {/* Categories */}
      <div className="mt-6 flex flex-wrap gap-2">
        {kategoriList.map((k) => (
          <button
            key={k.slug}
            onClick={() => onPickKategori(k.slug)}
            className={cn(
              "px-3 py-1.5 text-sm rounded-full border border-border bg-card hover:bg-muted transition",
              kategoriParam === k.slug && "bg-primary text-primary-foreground border-transparent",
            )}
          >
            {k.name}
          </button>
        ))}
      </div>

      <div className="mt-4 text-sm opacity-70">{total} produk ditemukan</div>

      {/* Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 mt-4">
        {current.map(({ p, match }) => (
          <ProductCard key={`${p.slug}`} product={p} match={match} />
        ))}
      </div>

      {total === 0 && <p className="mt-12 text-center opacity-70">Tidak ada produk yang cocok dengan pencarian.</p>}

      {totalPages > 1 && (
        <div className="mt-8 flex items-center justify-center gap-2">
          <button
            onClick={() => goPage(page - 1)}
            disabled={page === 1}
            className="rounded-full border border-border px-3 py-1.5 text-sm disabled:opacity-50"
            aria-label="Halaman sebelumnya"
          >
            Sebelumnya
          </button>
          <span className="text-sm">
            Halaman {page} dari {totalPages}
          </span>
          <button
            onClick={() => goPage(page + 1)}
            disabled={page === totalPages}
            className="rounded-full border border-border px-3 py-1.5 text-sm disabled:opacity-50"
            aria-label="Halaman berikutnya"
          >
            Berikutnya
          </button>
        </div>
      )}
    </div>
  )
}
