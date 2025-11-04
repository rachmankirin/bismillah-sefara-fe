// Admin Controller - Centralized admin operations
export interface AdminStats {
  totalProducts: number
  totalOrders: number
  totalUsers: number
  totalRevenue: number
  recentOrders: any[]
  lowStockProducts: any[]
}

export interface AdminProduct {
  id: string
  name: string
  slug: string
  price: number
  category: string
  brand?: string
  stock: number
  image?: string
  description?: string
}

export interface AdminOrder {
  id: string
  userId: string
  total: number
  status: string
  createdAt: string
  items: any[]
}

export interface AdminUser {
  id: string
  email: string
  name: string
  role: string
  createdAt: string
}

// Fetch dashboard statistics
export async function getDashboardStats(): Promise<AdminStats> {
  const res = await fetch("/api/admin/stats")
  if (!res.ok) throw new Error("Failed to fetch stats")
  return res.json()
}

// Product Management
export async function getAdminProducts(params?: { page?: number; limit?: number; search?: string }) {
  const query = new URLSearchParams()
  if (params?.page) query.set("page", String(params.page))
  if (params?.limit) query.set("limit", String(params.limit))
  if (params?.search) query.set("search", params.search)

  const res = await fetch(`/api/admin/products?${query}`)
  if (!res.ok) throw new Error("Failed to fetch products")
  return res.json()
}

export async function createAdminProduct(data: Partial<AdminProduct>) {
  const res = await fetch("/api/admin/products", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  })
  if (!res.ok) throw new Error("Failed to create product")
  return res.json()
}

export async function updateAdminProduct(id: string, data: Partial<AdminProduct>) {
  const res = await fetch(`/api/admin/products/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  })
  if (!res.ok) throw new Error("Failed to update product")
  return res.json()
}

export async function deleteAdminProduct(id: string) {
  const res = await fetch(`/api/admin/products/${id}`, { method: "DELETE" })
  if (!res.ok) throw new Error("Failed to delete product")
  return res.json()
}

// Order Management
export async function getAdminOrders(params?: { page?: number; limit?: number; status?: string }) {
  const query = new URLSearchParams()
  if (params?.page) query.set("page", String(params.page))
  if (params?.limit) query.set("limit", String(params.limit))
  if (params?.status) query.set("status", params.status)

  const res = await fetch(`/api/admin/orders?${query}`)
  if (!res.ok) throw new Error("Failed to fetch orders")
  return res.json()
}

export async function updateAdminOrderStatus(id: string, status: string) {
  const res = await fetch(`/api/admin/orders/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ status }),
  })
  if (!res.ok) throw new Error("Failed to update order")
  return res.json()
}

export async function deleteAdminOrder(id: string) {
  const res = await fetch(`/api/admin/orders/${id}`, { method: "DELETE" })
  if (!res.ok) throw new Error("Failed to delete order")
  return res.json()
}

// User Management
export async function getAdminUsers(params?: { page?: number; limit?: number; search?: string }) {
  const query = new URLSearchParams()
  if (params?.page) query.set("page", String(params.page))
  if (params?.limit) query.set("limit", String(params.limit))
  if (params?.search) query.set("search", params.search)

  const res = await fetch(`/api/admin/users?${query}`)
  if (!res.ok) throw new Error("Failed to fetch users")
  return res.json()
}

export async function deleteAdminUser(id: string) {
  const res = await fetch(`/api/admin/users/${id}`, { method: "DELETE" })
  if (!res.ok) throw new Error("Failed to delete user")
  return res.json()
}

// Brand Management
export async function getAdminBrands() {
  const res = await fetch("/api/admin/brands")
  if (!res.ok) throw new Error("Failed to fetch brands")
  return res.json()
}

export async function createAdminBrand(data: { name: string; slug: string; description?: string; logo_url?: string }) {
  const res = await fetch("/api/admin/brands", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  })
  if (!res.ok) throw new Error("Failed to create brand")
  return res.json()
}

export async function updateAdminBrand(
  id: string,
  data: Partial<{ name: string; slug: string; description: string; logo_url: string }>,
) {
  const res = await fetch(`/api/admin/brands/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  })
  if (!res.ok) throw new Error("Failed to update brand")
  return res.json()
}

export async function deleteAdminBrand(id: string) {
  const res = await fetch(`/api/admin/brands/${id}`, { method: "DELETE" })
  if (!res.ok) throw new Error("Failed to delete brand")
  return res.json()
}
