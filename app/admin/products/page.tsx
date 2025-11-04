"use client"

import type React from "react"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/components/auth/auth-context"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card } from "@/components/ui/card"
import { ArrowLeft, Plus, Trash2, Edit2, X } from "lucide-react"
import Link from "next/link"

interface Product {
  id: string | number
  name: string
  slug: string
  price: number
  category: string
  brand?: string
  image?: string
  description?: string
  ingredients?: string[]
}

interface Category {
  id?: string | number
  slug: string
  name: string
}

interface Ingredient {
  id: string | number
  name: string
  slug: string
  benefits: string
}

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api"

export default function ProductsPage() {
  const router = useRouter()
  const { user, loading } = useAuth()
  const [products, setProducts] = useState<Product[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [ingredients, setIngredients] = useState<Ingredient[]>([])
  const [pageLoading, setPageLoading] = useState(true)
  const [editingId, setEditingId] = useState<string | number | null>(null)
  const [newProduct, setNewProduct] = useState({
    name: "",
    slug: "",
    price: 0,
    category: "",
    brand: "",
    description: "",
    ingredients: [] as string[],
  })
  const [selectedIngredients, setSelectedIngredients] = useState<string[]>([])
  const [newIngredientName, setNewIngredientName] = useState("")
  const [newIngredientBenefits, setNewIngredientBenefits] = useState("")
  const [creatingIngredient, setCreatingIngredient] = useState(false)

  useEffect(() => {
    if (!loading && (!user || user.role !== "admin")) {
      router.push("/admin")
    }
  }, [user, loading, router])

  useEffect(() => {
    if (user?.role === "admin") {
      fetchProducts()
      fetchCategories()
      fetchIngredients()
    }
  }, [user])

  const fetchProducts = async () => {
    try {
      console.log("[v0] Fetching products from Laravel API...")
      const res = await fetch(`${API_BASE}/products`)
      if (!res.ok) throw new Error(`API error: ${res.status}`)
      const data = await res.json()
      console.log("[v0] Products fetched:", data)
      setProducts(Array.isArray(data) ? data : data.data || [])
    } catch (err) {
      console.error("[v0] Error fetching products:", err)
      alert("Gagal mengambil produk dari server")
    } finally {
      setPageLoading(false)
    }
  }

  const fetchCategories = async () => {
    try {
      const res = await fetch(`${API_BASE}/categories`)
      if (!res.ok) throw new Error(`API error: ${res.status}`)
      const data = await res.json()
      setCategories(Array.isArray(data) ? data : data.data || [])
    } catch (err) {
      console.error("Error fetching categories:", err)
    }
  }

  const fetchIngredients = async () => {
    try {
      const res = await fetch(`${API_BASE}/ingredients`)
      if (!res.ok) throw new Error(`API error: ${res.status}`)
      const data = await res.json()
      setIngredients(Array.isArray(data) ? data : data.data || [])
    } catch (err) {
      console.error("Error fetching ingredients:", err)
    }
  }

  const handleCreateIngredient = async () => {
    if (!newIngredientName.trim()) {
      alert("Nama bahan harus diisi")
      return
    }

    setCreatingIngredient(true)
    try {
      const slug = newIngredientName.toLowerCase().replace(/\s+/g, "-")
      const res = await fetch(`${API_BASE}/ingredients`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newIngredientName,
          slug: slug,
          benefits: newIngredientBenefits,
        }),
      })

      if (!res.ok) throw new Error(`API error: ${res.status}`)
      const newIngredient = await res.json()
      setIngredients([...ingredients, newIngredient])
      setSelectedIngredients([...selectedIngredients, newIngredient.id.toString()])
      setNewIngredientName("")
      setNewIngredientBenefits("")
    } catch (err) {
      console.error("[v0] Error creating ingredient:", err)
      alert("Gagal membuat bahan")
    } finally {
      setCreatingIngredient(false)
    }
  }

  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newProduct.name || !newProduct.slug || !newProduct.category) {
      alert("Nama, slug, dan kategori harus diisi")
      return
    }

    try {
      const method = editingId ? "PUT" : "POST"
      const url = editingId ? `${API_BASE}/products/${editingId}` : `${API_BASE}/products`

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...newProduct,
          ingredients: selectedIngredients,
        }),
      })

      if (!res.ok) throw new Error(`API error: ${res.status}`)

      setNewProduct({
        name: "",
        slug: "",
        price: 0,
        category: "",
        brand: "",
        description: "",
        ingredients: [],
      })
      setSelectedIngredients([])
      setEditingId(null)
      fetchProducts()
      alert(editingId ? "Produk berhasil diperbarui" : "Produk berhasil ditambahkan")
    } catch (err) {
      console.error("[v0] Error adding/updating product:", err)
      alert("Gagal menyimpan produk")
    }
  }

  const handleDeleteProduct = async (id: string | number) => {
    if (!confirm("Yakin ingin menghapus produk ini?")) return
    try {
      const res = await fetch(`${API_BASE}/products/${id}`, { method: "DELETE" })
      if (!res.ok) throw new Error(`API error: ${res.status}`)
      fetchProducts()
      alert("Produk berhasil dihapus")
    } catch (err) {
      console.error("[v0] Error deleting product:", err)
      alert("Gagal menghapus produk")
    }
  }

  const handleEditProduct = (product: Product) => {
    setNewProduct({
      name: product.name,
      slug: product.slug,
      price: product.price,
      category: product.category,
      brand: product.brand || "",
      description: product.description || "",
      ingredients: product.ingredients || [],
    })
    setSelectedIngredients(product.ingredients || [])
    setEditingId(product.id)
  }

  const toggleIngredient = (ingredientId: string) => {
    setSelectedIngredients((prev) =>
      prev.includes(ingredientId) ? prev.filter((id) => id !== ingredientId) : [...prev, ingredientId],
    )
  }

  if (loading || !user || user.role !== "admin") return null

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto max-w-6xl px-4 py-8">
        <Link href="/admin/dashboard" className="inline-flex items-center gap-2 text-primary hover:underline mb-6">
          <ArrowLeft className="h-4 w-4" />
          Kembali ke Dashboard
        </Link>

        <h1 className="text-3xl font-bold mb-8">{editingId ? "Edit" : "Manajemen"} Produk</h1>

        <Card className="p-6 mb-8">
          <h2 className="text-xl font-semibold mb-4">{editingId ? "Edit Produk" : "Tambah Produk Baru"}</h2>
          <form onSubmit={handleAddProduct} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                placeholder="Nama Produk"
                value={newProduct.name}
                onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
              />
              <Input
                placeholder="Slug"
                value={newProduct.slug}
                onChange={(e) => setNewProduct({ ...newProduct, slug: e.target.value })}
              />
              <Input
                type="number"
                placeholder="Harga"
                value={newProduct.price}
                onChange={(e) => setNewProduct({ ...newProduct, price: Number(e.target.value) })}
              />
              <select
                value={newProduct.category}
                onChange={(e) => setNewProduct({ ...newProduct, category: e.target.value })}
                className="px-3 py-2 border border-input rounded-md bg-background text-foreground"
              >
                <option value="">Pilih Kategori</option>
                {categories.map((cat) => (
                  <option key={cat.slug} value={cat.slug}>
                    {cat.name}
                  </option>
                ))}
              </select>
              <Input
                placeholder="Brand"
                value={newProduct.brand}
                onChange={(e) => setNewProduct({ ...newProduct, brand: e.target.value })}
              />
            </div>

            <textarea
              placeholder="Deskripsi Produk"
              value={newProduct.description}
              onChange={(e) => setNewProduct({ ...newProduct, description: e.target.value })}
              className="w-full px-3 py-2 border border-input rounded-md bg-background text-foreground min-h-24"
            />

            <div className="border-t pt-4">
              <label className="block text-sm font-medium mb-2">Buat Bahan Baru</label>
              <div className="space-y-2 mb-4">
                <Input
                  placeholder="Nama Bahan (contoh: Vitamin C)"
                  value={newIngredientName}
                  onChange={(e) => setNewIngredientName(e.target.value)}
                />
                <Input
                  placeholder="Manfaat (contoh: Mencerahkan kulit)"
                  value={newIngredientBenefits}
                  onChange={(e) => setNewIngredientBenefits(e.target.value)}
                />
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleCreateIngredient}
                  disabled={creatingIngredient || !newIngredientName.trim()}
                  className="gap-2 bg-transparent"
                >
                  <Plus className="h-4 w-4" />
                  {creatingIngredient ? "Membuat..." : "Buat Bahan"}
                </Button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Pilih Bahan (Ingredients)</label>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-2 p-3 border border-input rounded-md bg-muted/50">
                {ingredients.map((ingredient) => (
                  <label key={ingredient.id} className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={selectedIngredients.includes(ingredient.id.toString())}
                      onChange={() => toggleIngredient(ingredient.id.toString())}
                      className="rounded"
                    />
                    <span className="text-sm">{ingredient.name}</span>
                  </label>
                ))}
              </div>
              {selectedIngredients.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-2">
                  {selectedIngredients.map((id) => {
                    const ing = ingredients.find((i) => i.id.toString() === id)
                    return (
                      <div
                        key={id}
                        className="flex items-center gap-1 bg-primary text-primary-foreground px-2 py-1 rounded text-sm"
                      >
                        {ing?.name}
                        <button type="button" onClick={() => toggleIngredient(id)} className="ml-1 hover:opacity-70">
                          <X className="h-3 w-3" />
                        </button>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>

            <div className="flex gap-2">
              <Button type="submit" className="gap-2">
                <Plus className="h-4 w-4" />
                {editingId ? "Perbarui Produk" : "Tambah Produk"}
              </Button>
              {editingId && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setEditingId(null)
                    setNewProduct({
                      name: "",
                      slug: "",
                      price: 0,
                      category: "",
                      brand: "",
                      description: "",
                      ingredients: [],
                    })
                    setSelectedIngredients([])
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
          <h2 className="text-xl font-semibold">Daftar Produk</h2>
          {pageLoading ? (
            <p className="text-muted-foreground">Memuat...</p>
          ) : products.length === 0 ? (
            <p className="text-muted-foreground">Belum ada produk</p>
          ) : (
            <div className="grid gap-4">
              {products.map((product) => (
                <Card key={product.id} className="p-4">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <h3 className="font-semibold">{product.name}</h3>
                      <p className="text-sm text-muted-foreground">
                        {product.category} • Rp {product.price.toLocaleString("id-ID")}
                      </p>
                      {product.brand && <p className="text-sm">Brand: {product.brand}</p>}
                      {product.description && (
                        <p className="text-sm mt-2 text-muted-foreground line-clamp-2">{product.description}</p>
                      )}
                      {product.ingredients && product.ingredients.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-2">
                          {product.ingredients.map((ingId) => {
                            const ing = ingredients.find((i) => i.id.toString() === ingId?.toString())
                            return (
                              <span key={ingId} className="text-xs bg-muted px-2 py-1 rounded">
                                {ing?.name || ingId}
                              </span>
                            )
                          })}
                        </div>
                      )}
                    </div>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleEditProduct(product)}
                        className="gap-2 bg-transparent"
                      >
                        <Edit2 className="h-4 w-4" />
                        Edit
                      </Button>
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => handleDeleteProduct(product.id)}
                        className="gap-2"
                      >
                        <Trash2 className="h-4 w-4" />
                        Hapus
                      </Button>
                    </div>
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
