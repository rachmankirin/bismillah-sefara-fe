"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { ShoppingCart, LogIn, Search, Store } from "lucide-react"
import { useSWRLocalStorage } from "@/lib/swr-local"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

export function SiteHeader() {
  const router = useRouter()
  const { data: user } = useSWRLocalStorage("gm_user", null)
  const { data: cart } = useSWRLocalStorage("gm_cart", [] as any[])

  return (
    <header className="sticky top-0 z-50 bg-primary text-primary-foreground border-b border-primary/20">
      <div className="mx-auto max-w-6xl px-4 py-2 flex items-center gap-3">
        {/* Home: logo only, no text */}
        <Link href="/" aria-label="Beranda" className="shrink-0 rounded-full p-1 hover:opacity-90 transition">
          <img src="/images/design-mode/1.png" alt="Logo Beranda" className="h-8 w-8 rounded-full ring-1 ring-primary/30" />
        </Link>

        {/* Big floating search button that routes to Produk */}
        <button
          aria-label="Cari produk skincare"
          onClick={() => router.push("/produk?openSearch=1")}
          className="flex-1 rounded-full px-4 py-2 bg-background text-foreground border border-border shadow-sm hover:shadow-md transition inline-flex items-center gap-2"
        >
          <Search className="h-5 w-5 opacity-70" />
          <span className="text-sm opacity-70">Cari produk skincare...</span>
        </button>

        {/* Store button (no dropdown) */}
        {/* Replace Store button to direct Brand List link */}
        <Link
          href="/brand-list"
          className="rounded-full px-3 py-2 hover:bg-muted transition inline-flex items-center gap-2"
          aria-label="Daftar Brand"
        >
          {/* You may keep Store icon or switch to a tag/list icon */}
          <Store className="h-5 w-5" />
          <span className="hidden sm:inline text-sm">Brand</span>
        </Link>

        {/* Cart */}
        <Link href="/keranjang" className="relative rounded-full p-2 hover:bg-muted transition" aria-label="Keranjang">
          <ShoppingCart className="h-5 w-5" />
          {cart && cart.length > 0 && (
            <span className="absolute -top-1 -right-1 inline-flex items-center justify-center text-[10px] px-1.5 py-0.5 rounded-full bg-primary text-primary-foreground">
              {cart.length}
            </span>
          )}
        </Link>

        {/* Login/Profile */}
        {user ? (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="rounded-full p-1 hover:bg-muted transition" aria-label="Profil">
                {(() => {
                  const avatar: string | undefined = user?.avatar || user?.photoURL || user?.avatarUrl || user?.image
                  const display: string = user?.name || user?.fullName || user?.username || user?.email || "Profil"
                  const initial = (display || "P").trim().charAt(0)?.toUpperCase() || "P"
                  return avatar ? (
                    <img
                      src={avatar || "/placeholder.svg"}
                      alt="Foto Profil"
                      className="h-8 w-8 rounded-full object-cover ring-1 ring-primary/30"
                    />
                  ) : (
                    <div
                      className="h-8 w-8 rounded-full grid place-items-center font-semibold bg-background text-foreground ring-1 ring-primary/30"
                      aria-hidden
                    >
                      {initial}
                    </div>
                  )
                })()}
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              <DropdownMenuItem onClick={() => router.push("/profil")}>Edit Profil</DropdownMenuItem>
              <DropdownMenuItem onClick={() => router.push("/pesanan")}>Pesanan</DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={() => {
                  try {
                    localStorage.removeItem("gm_user")
                    window.dispatchEvent(new CustomEvent("gm_global_updated", { detail: { key: "gm_user" } }))
                  } catch {}
                  router.push("/")
                }}
              >
                Keluar
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        ) : (
          <Link
            href="/login"
            className="rounded-full p-2 hover:bg-muted transition inline-flex items-center gap-2"
            aria-label="Masuk"
          >
            <LogIn className="h-5 w-5" />
          </Link>
        )}
      </div>
    </header>
  )
}
