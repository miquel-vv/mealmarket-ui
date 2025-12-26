import { type NextRequest, NextResponse } from "next/server"
import { getDatabase } from "@/lib/mongodb"
import { ObjectId } from "mongodb"

export async function GET(request: NextRequest) {
    try {
        const userEmail = request.headers.get("x-user-email") || "demo@example.com"
        const db = await getDatabase()

        const invitations = await db
            .collection("group_invitations")
            .find({
                invitedEmail: userEmail,
                status: "pending",
            })
            .toArray()

        const invitationsWithDetails = await Promise.all(
            invitations.map(async (inv) => {
                const memberCount = await db.collection("group_members").countDocuments({ groupId: inv.groupId })

                return {
                    id: inv._id.toString(),
                    groupId: inv.groupId,
                    name: inv.groupName,
                    invitedBy: inv.invitedByName,
                    memberCount,
                    role: inv.role,
                }
            }),
        )

        return NextResponse.json(invitationsWithDetails)
    } catch (error) {
        console.error("Error fetching invitations:", error)
        return NextResponse.json({ error: "Failed to fetch invitations" }, { status: 500 })
    }
}

// POST create invitation
export async function POST(request: NextRequest) {
    try {
        const userId = request.headers.get("x-user-id") || "demo-user"
        const userName = request.headers.get("x-user-name") || "Demo User"

        const { groupId, email, role } = await request.json()

        if (!email || !groupId || !role) {
            return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
        }

        const db = await getDatabase()

        const membership = await db.collection("group_members").findOne({ groupId, userId })

        if (!membership || membership.role !== "owner") {
            return NextResponse.json({ error: "Only owners can invite members" }, { status: 403 })
        }

        const group = await db.collection("groups").findOne({ _id: new ObjectId(groupId) })

        if (!group) {
            return NextResponse.json({ error: "Group not found" }, { status: 404 })
        }

        const invitation = {
            groupId,
            groupName: group.name,
            invitedBy: userId,
            invitedByName: userName,
            invitedEmail: email,
            role,
            status: "pending",
            createdAt: new Date(),
        }

        await db.collection("group_invitations").insertOne(invitation)

        return NextResponse.json({ success: true })
    } catch (error) {
        console.error("Error creating invitation:", error)
        return NextResponse.json({ error: "Failed to create invitation" }, { status: 500 })
    }
}
