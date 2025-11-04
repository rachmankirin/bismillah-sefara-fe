"use client"

import { useMemo, useState } from "react"
import Link from "next/link"
import { useSearchParams, useRouter } from "next/navigation"
import { products } from "@/lib/data"
import { computeMatchScore } from "@/lib/match"
import { useLocalSWR } from "@/lib/swr-local"
import ProductCard from "@/components/product-card"

function slugify(input: string) {
  return input
    .toLowerCase()
    .trim()
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9-]/g, "")
}
function unslugify(slug: string) {
  return slug.replace(/-/g, " ")
}

const PER_PAGE = 12

export default function BrandProductsPage({ params }: { params: { brand: string } }) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const q = searchParams.get("q") || ""
  const sort = searchParams.get("sort") || "relevan"
  const pageParam = Number(searchParams.get("page") || "1")
  const pageInitial = Number.isFinite(pageParam) && pageParam > 0 ? pageParam : 1

  // User prefs for skin score
  const { data: user } = useLocalSWR("gm_user", null)

  // Resolve brand label from slug, and gather brand products
  const brandSlug = params.brand
  // Find canonical brand by matching slugified names from data
  const knownBrands = useMemo(() => {
    return Array.from(new Set(products.map((p: any) => (p.brand || "Lainnya").trim())))
  }, [])
  const canonicalBrand =
    knownBrands.find((b) => slugify(b) === brandSlug) || unslugify(brandSlug).replace(/\b\w/g, (m) => m.toUpperCase())

  const brandProducts = useMemo(() => {
    return products.filter((p: any) => {
      const b = (p.brand || "Lainnya").trim()
      return slugify(b) === brandSlug
    })
  }, [brandSlug])

  // Categories within brand
  const categories = useMemo(() => {
    return Array.from(new Set(brandProducts.map((p: any) => p.category || "Lainnya"))).sort()
  }, [brandProducts])

  const [selectedCat, setSelectedCat] = useState<string | null>(null)

  // Filter + search + category
  const filtered = useMemo(() => {
    const term = q.toLowerCase().trim()
    return brandProducts.filter((p: any) => {
      const inCat = selectedCat ? (p.category || "Lainnya") === selectedCat : true
      const inText =
        !term ||
        p.name?.toLowerCase().includes(term) ||
        (p.brand || "").toLowerCase().includes(term) ||
        (p.tags || []).some((t: string) => t.toLowerCase().includes(term))
      return inCat && inText
    })
  }, [brandProducts, q, selectedCat])

  // Score for sorting
  const enriched = useMemo(() => {
    return filtered.map((p: any) => {
      const score = user ? computeMatchScore(p, user.preferences || null) : 0
      return { ...p, _score: score }
    })
  }, [filtered, user])

  const sorted = useMemo(() => {
    const list = [...enriched]
    switch (sort) {
      case "harga-asc":
        list.sort((a: any, b: any) => (a.price || 0) - (b.price || 0))
        break
      case "harga-desc":
        list.sort((a: any, b: any) => (b.price || 0) - (a.price || 0))
        break
      case "skore-desc":
        list.sort((a: any, b: any) => (b._score || 0) - (a._score || 0))
        break
      default:
        // relevan: score desc then name
        list.sort((a: any, b: any) => (b._score || 0) - (a._score || 0) || a.name.localeCompare(b.name))
    }
    return list
  }, [enriched, sort])

  // Pagination
  const [page, setPage] = useState<number>(pageInitial)
  const totalPages = Math.max(1, Math.ceil(sorted.length / PER_PAGE))
  const safePage = Math.min(Math.max(page, 1), totalPages)
  const start = (safePage - 1) * PER_PAGE
  const current = sorted.slice(start, start + PER_PAGE)

  function updateParam(name: string, value: string) {
    const sp = new URLSearchParams(searchParams.toString())
    if (value) sp.set(name, value)
    else sp.delete(name)
    // Reset to page 1 if sort/search changed
    if (name !== "page") sp.set("page", "1")
    router.push(`?${sp.toString()}`)
    if (name === "page") setPage(Number(value) || 1)
    else setPage(1)
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      {/* Hero */}
      <section className="rounded-xl bg-primary text-primary-foreground p-6">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold">{canonicalBrand}</h1>
            <p className="opacity-90">Produk dari brand {canonicalBrand}. Temukan yang cocok untuk kulitmu.</p>
          </div>
          <Link href="/brand-list" className="underline text-sm opacity-90">
            Kembali ke Daftar Brand
          </Link>
        </div>
      </section>

      {/* Controls */}
      <div className="mt-6 flex flex-col md:flex-row md:items-center gap-4">
        <div className="flex-1">
          <input
            value={q}
            onChange={(e) => updateParam("q", e.target.value)}
            placeholder="Cari produk di brand ini..."
            className="w-full rounded-lg border border-border bg-background px-3 py-2"
            aria-label="Cari produk di brand ini"
          />
        </div>
        <div className="flex items-center gap-2">
          <label className="text-sm opacity-80">Urutkan</label>
          <select
            value={sort}
            onChange={(e) => updateParam("sort", e.target.value)}
            className="rounded-md border border-border bg-background px-2 py-2 text-sm"
            aria-label="Urutkan produk"
          >
            <option value="relevan">Relevan (Skin Score)</option>
            <option value="skore-desc">Skin Score Tertinggi</option>
            <option value="harga-asc">Harga Termurah</option>
            <option value="harga-desc">Harga Termahal</option>
          </select>
        </div>
      </div>

      {/* Category chips */}
      <div className="mt-4 flex flex-wrap gap-2">
        <button
          onClick={() => setSelectedCat(null)}
          className={`px-3 py-1 rounded-full border border-border text-sm ${!selectedCat ? "bg-primary text-primary-foreground" : "bg-background"}`}
        >
          Semua Kategori
        </button>
        {categories.map((c) => (
          <button
            key={c}
            onClick={() => setSelectedCat(c === selectedCat ? null : c)}
            className={`px-3 py-1 rounded-full border border-border text-sm ${selectedCat === c ? "bg-primary text-primary-foreground" : "bg-background"}`}
          >
            {c}
          </button>
        ))}
      </div>

      {/* Result meta */}
      <div className="mt-4 text-sm opacity-70">
        Menampilkan {current.length} dari {sorted.length} produk {selectedCat ? `dalam kategori "${selectedCat}"` : ""}.
      </div>

      {/* Grid */}
      <div className="mt-4 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {current.map((p: any) => (
          <ProductCard key={p.slug} product={p} matchScore={p._score ?? 0} />
        ))}
      </div>

      {/* Pagination */}
      <div className="mt-6 flex items-center justify-center gap-2">
        <button
          disabled={safePage <= 1}
          onClick={() => updateParam("page", String(safePage - 1))}
          className="px-3 py-2 rounded-md border border-border disabled:opacity-50"
        >
          ‹ Sebelumnya
        </button>
        <div className="text-sm">
          Halaman {safePage} dari {totalPages}
        </div>
        <button
          disabled={safePage >= totalPages}
          onClick={() => updateParam("page", String(safePage + 1))}
          className="px-3 py-2 rounded-md border border-border disabled:opacity-50"
        >
          Berikutnya ›
        </button>
      </div>
    </div>
  )
}
