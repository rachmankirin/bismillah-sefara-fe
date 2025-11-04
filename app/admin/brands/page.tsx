"use client"

import type React from "react"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/components/auth/auth-context"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card } from "@/components/ui/card"
import { ArrowLeft, Plus, Trash2, Edit2 } from "lucide-react"
import Link from "next/link"

interface Brand {
  id: string | number
  name: string
  slug: string
  description?: string
  logo?: string
}

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api"

export default function BrandsPage() {
  const router = useRouter()
  const { user, loading } = useAuth()
  const [brands, setBrands] = useState<Brand[]>([])
  const [pageLoading, setPageLoading] = useState(true)
  const [editingId, setEditingId] = useState<string | number | null>(null)
  const [newBrand, setNewBrand] = useState({ name: "", slug: "", description: "" })

  useEffect(() => {
    if (!loading && (!user || user.role !== "admin")) {
      router.push("/admin")
    }
  }, [user, loading, router])

  useEffect(() => {
    if (user?.role === "admin") {
      fetchBrands()
    }
  }, [user])

  const fetchBrands = async () => {
    try {
      console.log("[v0] Fetching brands from Laravel API...")
      const res = await fetch(`${API_BASE}/brands`)
      if (!res.ok) throw new Error(`API error: ${res.status}`)
      const data = await res.json()
      setBrands(Array.isArray(data) ? data : data.data || [])
    } catch (err) {
      console.error("[v0] Error fetching brands:", err)
      alert("Gagal mengambil brand dari server")
    } finally {
      setPageLoading(false)
    }
  }

  const handleAddBrand = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newBrand.name || !newBrand.slug) return

    try {
      const method = editingId ? "PUT" : "POST"
      const url = editingId ? `${API_BASE}/brands/${editingId}` : `${API_BASE}/brands`

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newBrand),
      })

      if (!res.ok) throw new Error(`API error: ${res.status}`)

      setNewBrand({ name: "", slug: "", description: "" })
      setEditingId(null)
      fetchBrands()
      alert(editingId ? "Brand berhasil diperbarui" : "Brand berhasil ditambahkan")
    } catch (err) {
      console.error("[v0] Error adding/updating brand:", err)
      alert("Gagal menyimpan brand")
    }
  }

  const handleDeleteBrand = async (id: string | number) => {
    if (!confirm("Yakin ingin menghapus brand ini?")) return
    try {
      const res = await fetch(`${API_BASE}/brands/${id}`, { method: "DELETE" })
      if (!res.ok) throw new Error(`API error: ${res.status}`)
      fetchBrands()
      alert("Brand berhasil dihapus")
    } catch (err) {
      console.error("[v0] Error deleting brand:", err)
      alert("Gagal menghapus brand")
    }
  }

  const handleEditBrand = (brand: Brand) => {
    setNewBrand({
      name: brand.name,
      slug: brand.slug,
      description: brand.description || "",
    })
    setEditingId(brand.id)
  }

  if (loading || !user || user.role !== "admin") return null

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto max-w-6xl px-4 py-8">
        <Link href="/admin/dashboard" className="inline-flex items-center gap-2 text-primary hover:underline mb-6">
          <ArrowLeft className="h-4 w-4" />
          Kembali ke Dashboard
        </Link>

        <h1 className="text-3xl font-bold mb-8">{editingId ? "Edit" : "Manajemen"} Brand</h1>

        <Card className="p-6 mb-8">
          <h2 className="text-xl font-semibold mb-4">{editingId ? "Edit Brand" : "Tambah Brand Baru"}</h2>
          <form onSubmit={handleAddBrand} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Input
                placeholder="Nama Brand"
                value={newBrand.name}
                onChange={(e) => setNewBrand({ ...newBrand, name: e.target.value })}
              />
              <Input
                placeholder="Slug"
                value={newBrand.slug}
                onChange={(e) => setNewBrand({ ...newBrand, slug: e.target.value })}
              />
              <Input
                placeholder="Deskripsi"
                value={newBrand.description}
                onChange={(e) => setNewBrand({ ...newBrand, description: e.target.value })}
              />
            </div>
            <div className="flex gap-2">
              <Button type="submit" className="gap-2">
                <Plus className="h-4 w-4" />
                {editingId ? "Perbarui Brand" : "Tambah Brand"}
              </Button>
              {editingId && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setEditingId(null)
                    setNewBrand({ name: "", slug: "", description: "" })
                  }}
                  className="bg-transparent"
                >
                  Batal
                </Button>
              )}
            </div>
          </form>
        </Card>

        <div className="space-y-4">
          <h2 className="text-xl font-semibold">Daftar Brand</h2>
          {pageLoading ? (
            <p className="text-muted-foreground">Memuat...</p>
          ) : brands.length === 0 ? (
            <p className="text-muted-foreground">Belum ada brand</p>
          ) : (
            <div className="grid gap-4">
              {brands.map((brand) => (
                <Card key={brand.id} className="p-4 flex items-center justify-between">
                  <div>
                    <h3 className="font-semibold">{brand.name}</h3>
                    <p className="text-sm text-muted-foreground">{brand.slug}</p>
                    {brand.description && <p className="text-sm mt-1">{brand.description}</p>}
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleEditBrand(brand)}
                      className="gap-2 bg-transparent"
                    >
                      <Edit2 className="h-4 w-4" />
                      Edit
                    </Button>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => handleDeleteBrand(brand.id)}
                      className="gap-2"
                    >
                      <Trash2 className="h-4 w-4" />
                      Hapus
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
