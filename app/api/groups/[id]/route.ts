import { type NextRequest, NextResponse } from "next/server"
import { getDatabase } from "@/lib/mongodb"
import { ObjectId } from "mongodb"

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
    try {
        const userId = request.headers.get("x-user-id") || "demo-user"
        const { id } = await params

        if (!ObjectId.isValid(id)) {
            return NextResponse.json({ error: "Invalid group ID" }, { status: 400 })
        }

        const db = await getDatabase()

        const group = await db.collection("groups").findOne({ _id: new ObjectId(id) })

        if (!group) {
            return NextResponse.json({ error: "Group not found" }, { status: 404 })
        }

        const members = await db.collection("group_members").find({ groupId: id }).toArray()

        const currentUserMembership = members.find((m) => m.userId === userId)

        if (!currentUserMembership) {
            return NextResponse.json({ error: "Access denied" }, { status: 403 })
        }

        const groupData = {
            id: group._id.toString(),
            name: group.name,
            role: currentUserMembership.role,
            members: members.map((m) => ({
                id: m._id.toString(),
                name: m.userName,
                email: m.userEmail,
                role: m.role,
            })),
        }

        return NextResponse.json(groupData)
    } catch (error) {
        console.error(" Error fetching group:", error)
        return NextResponse.json({ error: "Failed to fetch group" }, { status: 500 })
    }
}

export async function PATCH(request: NextRequest, { params }: { params: { id: string } }) {
    try {
        const userId = request.headers.get("x-user-id") || "demo-user"
        const { id } = await params
        const { name } = await request.json()

        if (!ObjectId.isValid(id)) {
            return NextResponse.json({ error: "Invalid group ID" }, { status: 400 })
        }

        const db = await getDatabase()

        const membership = await db.collection("group_members").findOne({ groupId: id, userId })

        if (!membership || membership.role !== "owner") {
            return NextResponse.json({ error: "Only owners can update the group" }, { status: 403 })
        }

        await db
            .collection("groups")
            .updateOne({ _id: new ObjectId(id) }, { $set: { name: name.trim(), updatedAt: new Date() } })

        return NextResponse.json({ success: true })
    } catch (error) {
        console.error(" Error updating group:", error)
        return NextResponse.json({ error: "Failed to update group" }, { status: 500 })
    }
}

export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
    try {
        const userId = request.headers.get("x-user-id") || "demo-user"
        const { id } = params

        if (!ObjectId.isValid(id)) {
            return NextResponse.json({ error: "Invalid group ID" }, { status: 400 })
        }

        const db = await getDatabase()

        const membership = await db.collection("group_members").findOne({ groupId: id, userId })

        if (!membership || membership.role !== "owner") {
            return NextResponse.json({ error: "Only owners can delete the group" }, { status: 403 })
        }

        await db.collection("groups").deleteOne({ _id: new ObjectId(id) })
        await db.collection("group_members").deleteMany({ groupId: id })
        await db.collection("group_invitations").deleteMany({ groupId: id })

        return NextResponse.json({ success: true })
    } catch (error) {
        console.error(" Error deleting group:", error)
        return NextResponse.json({ error: "Failed to delete group" }, { status: 500 })
    }
}
