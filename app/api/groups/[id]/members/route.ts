import { type NextRequest, NextResponse } from "next/server"
import { getDatabase } from "@/lib/mongodb"
import { ObjectId } from "mongodb"

// POST promote member to owner
export async function POST(request: NextRequest, { params }: { params: { id: string } }) {
    try {
        const userId = request.headers.get("x-user-id") || "demo-user"
        const { id } = params
        const { memberId, action } = await request.json()

        if (!ObjectId.isValid(id)) {
            return NextResponse.json({ error: "Invalid group ID" }, { status: 400 })
        }

        const db = await getDatabase()

        const membership = await db.collection("group_members").findOne({ groupId: id, userId })

        if (!membership || membership.role !== "owner") {
            return NextResponse.json({ error: "Only owners can modify member roles" }, { status: 403 })
        }

        if (action === "promote") {
            await db
                .collection("group_members")
                .updateOne({ _id: new ObjectId(memberId), groupId: id }, { $set: { role: "owner" } })
        }

        return NextResponse.json({ success: true })
    } catch (error) {
        console.error(" Error updating member:", error)
        return NextResponse.json({ error: "Failed to update member" }, { status: 500 })
    }
}
