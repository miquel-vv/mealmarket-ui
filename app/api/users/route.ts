import { UserService } from "@/app/services/user-service"
import { type NextRequest, NextResponse } from "next/server"

// GET all users or search by email
export async function GET(request: NextRequest) {
    try {
        const searchParams = request.nextUrl.searchParams
        const email = searchParams.get("email")

        if (email) {
            const user = await UserService.getUserByEmail(email)
            if (!user) {
                return NextResponse.json({ error: "User not found" }, { status: 404 })
            }

            return NextResponse.json(user.toJSON())
        }

        const users = await UserService.getAllUsers()
        return NextResponse.json(users.map(user => user.toJSON()))
    } catch (error) {
        console.error("Error fetching users:", error)
        return NextResponse.json({ error: "Failed to fetch users" }, { status: 500 })
    }
}

// POST create new user
export async function POST(request: NextRequest) {
    try {
        const { email, name } = await request.json()

        if (!email || !name) {
            return NextResponse.json({ error: "Email and name are required" }, { status: 400 })
        }

        const user = await UserService.createUser(email, name)
        return NextResponse.json(user.toJSON())
    } catch (error) {
        console.error("Error creating user:", error)
        return NextResponse.json({ error: "Failed to create user" }, { status: 500 })
    }
}
