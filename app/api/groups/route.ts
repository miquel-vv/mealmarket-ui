import { type NextRequest, NextResponse } from "next/server"
import { getDatabase } from "@/lib/mongodb"
import { ObjectId } from "mongodb"

export async function GET(request: NextRequest) {
    try {
        const userId = request.headers.get("x-user-id") || "demo-user"
        const db = await getDatabase()

        const memberships = await db.collection("group_members").find({ userId }).toArray()

        const groupIds = memberships.map((m) => new ObjectId(m.groupId))

        const groups = await db
            .collection("groups")
            .find({ _id: { $in: groupIds } })
            .toArray()

        const groupsWithDetails = await Promise.all(
            groups.map(async (group) => {
                const memberCount = await db.collection("group_members").countDocuments({ groupId: group._id.toString() })

                const membership = memberships.find((m) => m.groupId === group._id.toString())

                return {
                    id: group._id.toString(),
                    name: group.name,
                    role: membership?.role || "member",
                    memberCount,
                    hasInvitation: false,
                }
            }),
        )

        return NextResponse.json(groupsWithDetails)
    } catch (error) {
        console.error("Error fetching groups:", error)
        return NextResponse.json({ error: "Failed to fetch groups" }, { status: 500 })
    }
}

export async function POST(request: NextRequest) {
    try {
        const userId = request.headers.get("x-user-id") || "demo-user"
        const userName = request.headers.get("x-user-name") || "Demo User"
        const userEmail = request.headers.get("x-user-email") || "demo@example.com"

        const { name } = await request.json()

        if (!name || !name.trim()) {
            return NextResponse.json({ error: "Group name is required" }, { status: 400 })
        }

        const db = await getDatabase()

        const group = {
            name: name.trim(),
            createdBy: userId,
            createdAt: new Date(),
            updatedAt: new Date(),
        }

        const result = await db.collection("groups").insertOne(group)

        const member = {
            groupId: result.insertedId.toString(),
            userId,
            userName,
            userEmail,
            role: "owner",
            joinedAt: new Date(),
        }

        await db.collection("group_members").insertOne(member)

        return NextResponse.json({
            id: result.insertedId.toString(),
            name: group.name,
            role: "owner",
            memberCount: 1,
            hasInvitation: false,
        })
    } catch (error) {
        console.error("Error creating group:", error)
        return NextResponse.json({ error: "Failed to create group" }, { status: 500 })
    }
}
