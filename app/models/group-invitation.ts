import type { ObjectId } from "mongodb"

export class GroupInvitation {

    static readonly COLLECTION_NAME: string = "group_invitations"

    _id?: ObjectId
    groupId: string
    invitedBy: string
    invitedEmail: string
    role: "owner" | "member"
    status: "pending" | "accepted" | "declined"
    createdAt: Date

    constructor(
        groupId: string,
        invitedBy: string,
        invitedEmail: string,
        role: "owner" | "member",
        status: "pending" | "accepted" | "declined" = "pending",
        createdAt?: Date,
        _id?: ObjectId,
    ) {
        this._id = _id
        this.groupId = groupId
        this.invitedBy = invitedBy
        this.invitedEmail = invitedEmail
        this.role = role
        this.status = status
        this.createdAt = createdAt || new Date()
    }

    toJSON() {
        return {
            id: this._id?.toString(),
            groupId: this.groupId,
            invitedBy: this.invitedBy,
            invitedEmail: this.invitedEmail,
            role: this.role,
            status: this.status,
            createdAt: this.createdAt,
        }
    }
}
