import Link from "next/link"
import { categories, products } from "@/lib/data"
import { ArrowRight } from "lucide-react"

export default function HomePage() {
  return (
    <div>
      <section className="bg-primary text-primary-foreground">
        <div className="mx-auto max-w-6xl px-4 py-10 md:py-16">
          <div className="grid md:grid-cols-3 gap-8 items-center">
            <div className="space-y-4 md:col-span-2">
              <p className="text-sm uppercase tracking-wide opacity-80">Skincare Indonesia</p>
              <h1 className="text-4xl md:text-5xl font-semibold text-balance">
                Temukan skincare yang cocok untuk kulit kamu.
              </h1>
              <p className="text-pretty opacity-90">
                Glow Mall memudahkan kamu mencari produk dari berbagai kategori. Isi profil kulit untuk skor kecocokan
                personal.
              </p>
              <div className="flex gap-3">
                <Link
                  href="/produk"
                  className="inline-flex items-center gap-2 rounded-full bg-foreground text-background px-4 py-2"
                >
                  Jelajahi Produk <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/brand-list"
                  className="inline-flex items-center gap-2 rounded-full border border-foreground/30 px-4 py-2"
                >
                  Toko Resmi
                </Link>
              </div>
            </div>
            <div className="rounded-xl overflow-hidden border border-border bg-card/50 h-64 md:h-80">
              <img
                src="/images/skincare-hero.jpg"
                alt="Ilustrasi produk skincare"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 relative z-10 -mt-12 md:-mt-20 pb-12">
        <h3 className="text-xl font-semibold mb-4">Produk Pilihan</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Link
            href="/produk/dummy-serum"
            className="rounded-xl border border-border bg-card p-4 hover:bg-muted transition"
          >
            <div className="aspect-square overflow-hidden rounded-lg bg-muted mb-3">
              <img src="/botol-serum-skincare.jpg" alt="Dummy Serum Glow" className="w-full h-full object-cover" />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">Dummy Serum Glow</p>
                <p className="text-sm opacity-70">Serum • 30ml</p>
              </div>
              <p className="font-semibold">Rp129.000</p>
            </div>
          </Link>
          {products.slice(0, 3).map((p) => (
            <Link
              key={p.slug}
              href={`/produk/${p.slug}`}
              className="rounded-xl border border-border bg-card p-4 hover:bg-muted transition"
            >
              <div className="aspect-square overflow-hidden rounded-lg bg-muted mb-3">
                <img src={p.image || "/placeholder.svg"} alt={p.name} className="w-full h-full object-cover" />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium line-clamp-2">{p.name}</p>
                  <p className="text-sm opacity-70">{p.categoryLabel}</p>
                </div>
                <p className="font-semibold">Rp {p.price.toLocaleString("id-ID")}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12">
        <div className="rounded-xl bg-card text-card-foreground border border-border p-6">
          <h2 className="font-medium mb-4">Kategori Populer</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {categories.slice(0, 6).map((c) => (
              <Link
                key={c.slug}
                href={`/produk?kategori=${encodeURIComponent(c.slug)}`}
                className="rounded-lg border border-border bg-muted hover:bg-card transition p-3 text-center text-sm"
              >
                {c.name}
              </Link>
            ))}
          </div>
          <p className="mt-4 text-sm opacity-70">Kunjungi halaman produk untuk melihat semua kategori.</p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12">
        <div className="rounded-xl border border-border p-6 bg-card">
          <h3 className="text-xl font-semibold mb-3">Toko Resmi Pilihan</h3>
          <p className="opacity-80 mb-4">Belanja aman dari toko resmi.</p>
          <Link
            href="/toko-resmi"
            className="inline-flex items-center gap-2 rounded-full bg-primary text-primary-foreground px-4 py-2"
          >
            Lihat Toko Resmi <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </div>
  )
}
