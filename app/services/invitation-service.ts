import { getDatabase } from "@/lib/mongodb"
import { GroupInvitation } from "@/app/models/group-invitation"
import { GroupMember } from "@/app/models/group-member"
import { ObjectId } from "mongodb"

export class InvitationService {
    static async getInvitationsByEmail(email: string): Promise<GroupInvitation[]> {
        const db = await getDatabase()
        const docs = await db.collection(GroupInvitation.COLLECTION_NAME).find({ invitedEmail: email, status: "pending" }).toArray()

        return docs.map(
            (doc) =>
                new GroupInvitation(
                    doc.groupId,
                    doc.groupName,
                    doc.invitedBy,
                    doc.role,
                    doc.status,
                    doc.createdAt,
                    doc._id,
                ),
        )
    }

    static async createInvitation(
        groupId: string,
        invitedBy: string,
        invitedEmail: string,
        role: "owner" | "member",
    ): Promise<GroupInvitation> {
        const db = await getDatabase()

        const membership = await db.collection(GroupMember.COLLECTION_NAME).findOne({ groupId, userId: invitedBy })
        if (!membership || membership.role !== "owner") {
            throw new Error("Only owners can invite members")
        }

        const invitation = new GroupInvitation(groupId, invitedBy, invitedEmail, role)
        await db.collection(GroupInvitation.COLLECTION_NAME).insertOne({
            groupId: invitation.groupId,
            invitedBy: invitation.invitedBy,
            invitedEmail: invitation.invitedEmail,
            role: invitation.role,
            status: invitation.status,
            createdAt: invitation.createdAt,
        })

        return invitation
    }

    static async acceptInvitation(
        invitationId: string,
        userId: string,
        userEmail: string,
    ): Promise<boolean> {
        if (!ObjectId.isValid(invitationId)) return false
        const db = await getDatabase()

        const invitation = await db.collection(GroupInvitation.COLLECTION_NAME).findOne({ _id: new ObjectId(invitationId) })

        if (!invitation || invitation.invitedEmail !== userEmail) {
            throw new Error("This invitation is not for you")
        }

        const member = new GroupMember(invitation.groupId, userId, invitation.role)
        await db.collection(GroupMember.COLLECTION_NAME).insertOne({
            groupId: member.groupId,
            userId: member.userId,
            role: member.role,
            joinedAt: member.joinedAt,
        })

        await db
            .collection("group_invitations")
            .updateOne({ _id: new ObjectId(invitationId) }, { $set: { status: "accepted" } })

        return true
    }

    static async declineInvitation(invitationId: string, userEmail: string): Promise<boolean> {
        if (!ObjectId.isValid(invitationId)) return false
        const db = await getDatabase()

        const invitation = await db.collection(GroupInvitation.COLLECTION_NAME).findOne({ _id: new ObjectId(invitationId) })

        if (!invitation || invitation.invitedEmail !== userEmail) {
            throw new Error("This invitation is not for you")
        }

        await db
            .collection(GroupInvitation.COLLECTION_NAME)
            .updateOne({ _id: new ObjectId(invitationId) }, { $set: { status: "declined" } })

        return true
    }
}
