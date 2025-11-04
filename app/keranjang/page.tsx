"use client"

import { useSWRLocalStorage } from "@/lib/swr-local"
import { useRouter } from "next/navigation"

export default function KeranjangPage() {
  const { data: cart, mutate } = useSWRLocalStorage("gm_cart", [] as any[])
  const router = useRouter()

  function removeAt(i: number) {
    const next = [...(cart || [])]
    next.splice(i, 1)
    localStorage.setItem("gm_cart", JSON.stringify(next))
    mutate(next, false)
  }

  const total = (cart || []).reduce((sum, it) => sum + (it.price || 0), 0)

  function handleCheckout() {
    if (!cart || cart.length === 0) return
    const userRaw = typeof window !== "undefined" ? localStorage.getItem("gm_user") : null
    if (!userRaw) {
      try {
        localStorage.setItem("gm_post_login_redirect", "/checkout")
      } catch (e) {}
      router.push("/login")
      return
    }

    try {
      localStorage.setItem("gm_checkout_draft", JSON.stringify({ items: cart, total, at: Date.now() }))
    } catch (e) {
      // optional: swallow write errors
    }
    router.push("/checkout")
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="text-2xl font-semibold mb-6">Keranjang</h1>
      <div className="space-y-3">
        {(cart || []).map((item, i) => (
          <div key={i} className="rounded-lg border border-border p-3 flex items-center gap-3">
            <img
              src={item.image || "/placeholder.svg"}
              alt={item.name}
              className="h-16 w-16 rounded-md border border-border object-cover"
            />
            <div className="flex-1">
              <div className="font-medium">{item.name}</div>
              <div className="text-sm opacity-70">Rp {item.price.toLocaleString("id-ID")}</div>
            </div>
            <button
              onClick={() => removeAt(i)}
              className="text-sm rounded-full border border-border px-3 py-1 hover:bg-muted"
            >
              Hapus
            </button>
          </div>
        ))}
      </div>
      <div className="mt-6 rounded-xl border border-border p-4 flex items-center justify-between">
        <div className="font-medium">Total</div>
        <div className="text-lg font-semibold">Rp {total.toLocaleString("id-ID")}</div>
      </div>
      <div className="mt-4 flex justify-end">
        <button
          onClick={handleCheckout}
          disabled={!cart || cart.length === 0}
          className="inline-flex items-center rounded-lg bg-primary text-primary-foreground px-5 py-2 font-medium disabled:opacity-50 hover:opacity-90"
        >
          Lanjut ke Checkout
        </button>
      </div>
    </div>
  )
}
