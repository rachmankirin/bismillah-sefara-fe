import { NextResponse } from "next/server"

const ADMIN_PASSWORD = "admin123"

export async function POST(request: Request) {
  try {
    const { password } = await request.json()

    if (!password) {
      return NextResponse.json({ message: "Password required" }, { status: 400 })
    }

    if (password !== ADMIN_PASSWORD) {
      return NextResponse.json({ message: "Invalid password" }, { status: 401 })
    }

    const token = Buffer.from(`admin:${Date.now()}`).toString("base64")
    const user = {
      id: "admin-1",
      email: "admin@glowmall.com",
      name: "Admin",
      role: "admin",
    }

    return NextResponse.json({
      token,
      user,
      message: "Admin login successful",
    })
  } catch (error) {
    return NextResponse.json({ message: "Internal server error" }, { status: 500 })
  }
}
