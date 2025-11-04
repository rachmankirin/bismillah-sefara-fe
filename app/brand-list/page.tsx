import Link from "next/link"
import { products } from "@/lib/data"

function slugify(input: string) {
  return input
    .toLowerCase()
    .trim()
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9-]/g, "")
}

export default function BrandListPage() {
  const brandCounts = products.reduce<Record<string, number>>((acc, p: any) => {
    const b = (p.brand || "Lainnya").trim()
    acc[b] = (acc[b] || 0) + 1
    return acc
  }, {})

  // Featured placeholders so the page doesn't look empty; you can replace via Filament later
  const featured = ["GlowPure", "DermaSoft", "AquaSkin", "RadiantLab"]

  const brands = Array.from(new Set([...Object.keys(brandCounts), ...featured])).sort((a, b) => a.localeCompare(b))

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <section className="rounded-xl bg-primary text-primary-foreground p-6">
        <h1 className="text-2xl font-semibold">Daftar Brand</h1>
        <p className="opacity-90">Jelajahi brand skincare favoritmu, lalu lihat produk khusus brand tersebut.</p>
      </section>

      <div className="mt-6 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {brands.map((b) => (
          <Link
            key={b}
            href={`/brand-list/${slugify(b)}`}
            className="rounded-xl border border-border bg-card hover:bg-muted transition p-4 flex items-center justify-between"
            aria-label={`Lihat produk brand ${b}`}
          >
            <div>
              <div className="font-medium">{b}</div>
              <div className="text-xs opacity-70">{brandCounts[b] || 0} produk</div>
            </div>
            <span className="text-xs underline">Lihat produk</span>
          </Link>
        ))}
      </div>
    </div>
  )
}
