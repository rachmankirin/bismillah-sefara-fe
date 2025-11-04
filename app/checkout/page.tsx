"use client"

export default function CheckoutPage() {
  function finalizeOrder() {
    try {
      const cartRaw = localStorage.getItem("gm_cart")
      const draftRaw = localStorage.getItem("gm_checkout_draft")
      const items = draftRaw ? JSON.parse(draftRaw) : cartRaw ? JSON.parse(cartRaw) : []
      const norm = (items || []).map((x: any) => ({
        slug: x.slug,
        name: x.name,
        price: x.price,
        image: x.image,
        qty: x.qty || 1,
      }))
      const total = norm.reduce((s: number, it: any) => s + it.price * it.qty, 0)
      const order = { id: `${Date.now()}`, createdAt: new Date().toISOString(), items: norm, total }
      const raw = localStorage.getItem("gm_orders")
      const list = raw ? JSON.parse(raw) : []
      list.unshift(order)
      localStorage.setItem("gm_orders", JSON.stringify(list))
      // clear draft and cart
      localStorage.removeItem("gm_checkout_draft")
      localStorage.setItem("gm_cart", JSON.stringify([]))
      window.dispatchEvent(new CustomEvent("gm_global_updated", { detail: { key: "gm_cart" } }))
      window.location.href = "/transaksi"
    } catch (e) {
      console.log("[v0] finalizeOrder error:", (e as any)?.message)
      window.location.href = "/transaksi"
    }
  }

  return (
    <main className="mx-auto max-w-5xl px-4 py-8 space-y-6">
      <header className="flex items-center justify-between">
        <h1 className="text-xl font-semibold text-pretty">Checkout</h1>
      </header>

      <section className="grid gap-6 md:grid-cols-3">
        <div className="md:col-span-2 rounded-xl border border-border bg-card p-6">
          <h2 className="font-medium mb-4">Detail Pengiriman</h2>
          <form className="grid gap-4">
            <div className="grid gap-1">
              <label className="text-sm">Nama Penerima</label>
              <input className="h-10 rounded-md border border-border bg-background px-3" placeholder="Nama lengkap" />
            </div>
            <div className="grid gap-1">
              <label className="text-sm">Alamat</label>
              <textarea
                className="min-h-24 rounded-md border border-border bg-background px-3 py-2"
                placeholder="Alamat lengkap, RT/RW, Kelurahan, Kecamatan"
              />
            </div>
            <div className="grid gap-1 md:grid-cols-2">
              <div>
                <label className="text-sm">Kota/Kabupaten</label>
                <input className="h-10 w-full rounded-md border border-border bg-background px-3" placeholder="Kota" />
              </div>
              <div>
                <label className="text-sm">Kode Pos</label>
                <input className="h-10 w-full rounded-md border border-border bg-background px-3" placeholder="12345" />
              </div>
            </div>
            <div className="grid gap-1 md:grid-cols-2">
              <div>
                <label className="text-sm">Nomor Telepon</label>
                <input
                  className="h-10 w-full rounded-md border border-border bg-background px-3"
                  placeholder="08xxxx"
                />
              </div>
              <div>
                <label className="text-sm">Catatan Kurir (opsional)</label>
                <input
                  className="h-10 w-full rounded-md border border-border bg-background px-3"
                  placeholder="Contoh: Titip di satpam"
                />
              </div>
            </div>
          </form>
        </div>

        <aside className="rounded-xl border border-border bg-card p-6">
          <h2 className="font-medium mb-4">Ringkasan Pesanan</h2>
          <div className="space-y-2 text-sm">
            <div className="flex items-center justify-between">
              <span>Subtotal</span>
              <span>Rp 0</span>
            </div>
            <div className="flex items-center justify-between">
              <span>Ongkos Kirim</span>
              <span>Rp 0</span>
            </div>
            <div className="flex items-center justify-between font-medium">
              <span>Total</span>
              <span>Rp 0</span>
            </div>
          </div>

          <div className="mt-6 grid gap-2">
            <a href="/pengiriman" className="h-10 rounded-md bg-primary text-primary-foreground text-center leading-10">
              Pilih Pengiriman
            </a>
            <a href="/transaksi" className="h-10 rounded-md bg-foreground text-background text-center leading-10">
              Lanjut ke Pembayaran
            </a>
            <button
              onClick={finalizeOrder}
              className="h-10 rounded-md bg-primary/90 text-primary-foreground text-center leading-10"
            >
              Selesaikan Pesanan (Demo)
            </button>
          </div>
          <p className="text-xs text-muted-foreground mt-2">
            Nanti integrasi pembayaran via Midtrans ditambahkan di sini.
          </p>
        </aside>
      </section>
    </main>
  )
}
