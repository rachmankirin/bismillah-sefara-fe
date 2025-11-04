"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/components/auth/auth-context"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { ArrowLeft, Trash2 } from "lucide-react"
import Link from "next/link"

interface User {
  id: string
  email: string
  name?: string
  createdAt?: string
}

export default function UsersPage() {
  const router = useRouter()
  const { user, loading } = useAuth()
  const [users, setUsers] = useState<User[]>([])
  const [pageLoading, setPageLoading] = useState(true)

  useEffect(() => {
    if (!loading && (!user || user.role !== "admin")) {
      router.push("/admin")
    }
  }, [user, loading, router])

  useEffect(() => {
    if (user?.role === "admin") {
      fetchUsers()
    }
  }, [user])

  const fetchUsers = async () => {
    try {
      const res = await fetch("/api/admin/users")
      const data = await res.json()
      setUsers(Array.isArray(data) ? data : [])
    } catch (err) {
      console.error("Error fetching users:", err)
    } finally {
      setPageLoading(false)
    }
  }

  const handleDeleteUser = async (id: string) => {
    if (!confirm("Yakin ingin menghapus pengguna ini?")) return
    try {
      const res = await fetch(`/api/admin/users/${id}`, { method: "DELETE" })
      if (res.ok) fetchUsers()
    } catch (err) {
      console.error("Error deleting user:", err)
    }
  }

  if (loading || !user || user.role !== "admin") return null

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto max-w-6xl px-4 py-8">
        <Link href="/admin/dashboard" className="inline-flex items-center gap-2 text-primary hover:underline mb-6">
          <ArrowLeft className="h-4 w-4" />
          Kembali ke Dashboard
        </Link>

        <h1 className="text-3xl font-bold mb-8">Manajemen Pengguna</h1>

        <div className="space-y-4">
          {pageLoading ? (
            <p className="text-muted-foreground">Memuat...</p>
          ) : users.length === 0 ? (
            <p className="text-muted-foreground">Belum ada pengguna</p>
          ) : (
            <div className="grid gap-4">
              {users.map((user) => (
                <Card key={user.id} className="p-4 flex items-center justify-between">
                  <div>
                    <h3 className="font-semibold">{user.name || "Tanpa Nama"}</h3>
                    <p className="text-sm text-muted-foreground">{user.email}</p>
                    {user.createdAt && (
                      <p className="text-xs text-muted-foreground mt-1">
                        Bergabung: {new Date(user.createdAt).toLocaleDateString("id-ID")}
                      </p>
                    )}
                  </div>
                  <Button variant="destructive" size="sm" onClick={() => handleDeleteUser(user.id)} className="gap-2">
                    <Trash2 className="h-4 w-4" />
                    Hapus
                  </Button>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
