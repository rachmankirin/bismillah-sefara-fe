"use client"

import { products } from "@/lib/data"
import { notFound } from "next/navigation"
import { ProductMatchPanel } from "@/components/product-match-panel"
import { ProductReviews } from "@/components/product-reviews"
import { useLocalSWR } from "@/lib/swr-local"

export default function ProductDetailPage({ params }: { params: { slug: string } }) {
  const { data: reviews = [] } = useLocalSWR<any[]>(`gm_reviews_${params.slug}`, [])
  const product = products.find((p) => p.slug === params.slug)
  if (!product) return notFound()

  const avg =
    Array.isArray(reviews) && reviews.length
      ? reviews.reduce((s: number, r: any) => s + (Number(r?.rating) || 0), 0) / reviews.length
      : null

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 grid md:grid-cols-2 gap-8">
      <div className="rounded-xl border border-border overflow-hidden group bg-card hover:shadow-lg transition-shadow cursor-zoom-in">
        <img
          src={product.image || "/placeholder.svg"}
          alt={product.name}
          className="w-full aspect-square object-cover transition-transform duration-300 ease-out scale-95 group-hover:scale-105"
        />
      </div>

      <div className="md:col-start-1 md:row-start-2 mt-4">
        {/* Previously here: <ProductMatchPanel /> */}
        <ProductReviews slug={product.slug} />
      </div>

      {/* right column details */}
      <div className="space-y-4">
        <div className="rounded-xl border border-border bg-card p-4">
          <ProductMatchPanel product={product} />
        </div>

        <h1 className="text-2xl font-semibold">{product.name}</h1>

        {avg !== null && (
          <div className="flex items-center gap-2">
            <svg aria-hidden="true" viewBox="0 0 20 20" className="h-5 w-5 fill-yellow-500">
              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 0 0 .95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.802 2.036a1 1 0 0 0-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.802-2.036a1 1 0 0 0-1.175 0L6.408 16.5c-.784.57-1.838-.197-1.54-1.118l1.07-3.292a1 1 0 0 0-.364-1.118L2.773 8.72c-.783-.57-.38-1.81.588-1.81h3.463a1 1 0 0 0 .95-.69l1.275-3.293Z" />
            </svg>
            <span className="font-semibold">{avg.toFixed(1)}</span>
            <span className="opacity-70 text-sm">({reviews.length} ulasan)</span>
          </div>
        )}

        <p className="opacity-80">Kategori: {product.categoryLabel}</p>
        <p className="text-lg font-medium">Rp {product.price.toLocaleString("id-ID")}</p>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => {
              try {
                const userRaw = typeof window !== "undefined" ? localStorage.getItem("gm_user") : null
                if (!userRaw) {
                  localStorage.setItem("gm_post_login_redirect", `/checkout`)
                  window.location.href = "/login"
                  return
                }
                const key = "gm_cart"
                const raw = typeof window !== "undefined" ? localStorage.getItem(key) : null
                const curr = raw ? (JSON.parse(raw) as any[]) : []
                const idx = curr.findIndex((it) => it.slug === product.slug)
                if (idx >= 0) {
                  curr[idx].qty = (curr[idx].qty || 1) + 1
                } else {
                  curr.push({
                    slug: product.slug,
                    name: product.name,
                    price: product.price,
                    image: product.image,
                    qty: 1,
                  })
                }
                localStorage.setItem(key, JSON.stringify(curr))
                window.dispatchEvent(new CustomEvent("gm_global_updated", { detail: { key } }))
                localStorage.setItem("gm_checkout_draft", JSON.stringify([{ ...product, qty: 1 }]))
                window.location.href = "/checkout"
              } catch (e) {
                console.log("[v0] error buy-now:", (e as any)?.message)
                window.location.href = "/checkout"
              }
            }}
            className="rounded-md bg-primary text-primary-foreground px-4 py-2"
          >
            Checkout
          </button>
          <button
            onClick={() => {
              try {
                const key = "gm_cart"
                const raw = typeof window !== "undefined" ? localStorage.getItem(key) : null
                const curr = raw ? (JSON.parse(raw) as any[]) : []
                const idx = curr.findIndex((it) => it.slug === product.slug)
                if (idx >= 0) {
                  curr[idx].qty = (curr[idx].qty || 1) + 1
                } else {
                  curr.push({
                    slug: product.slug,
                    name: product.name,
                    price: product.price,
                    image: product.image,
                    qty: 1,
                  })
                }
                localStorage.setItem(key, JSON.stringify(curr))
                window.dispatchEvent(new CustomEvent("gm_global_updated", { detail: { key } }))
              } catch (e) {
                console.log("[v0] error add-to-cart:", (e as any)?.message)
              }
            }}
            className="rounded-md border border-border px-4 py-2"
          >
            Tambah ke Keranjang
          </button>
        </div>

        <div>
          <h3 className="font-medium mb-2">Manfaat</h3>
          <ol className="list-decimal ml-5 opacity-90 space-y-1">
            {product.benefits.map((b) => (
              <li key={b}>{b}</li>
            ))}
          </ol>
        </div>

        <div>
          <h3 className="font-medium mb-2">Bahan Aktif</h3>
          <div className="rounded-lg border border-border overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-muted">
                <tr>
                  <th className="text-left px-3 py-2">Bahan</th>
                </tr>
              </thead>
              <tbody>
                {product.tags.map((t) => (
                  <tr key={t} className="border-t border-border">
                    <td className="px-3 py-2">{t}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}
