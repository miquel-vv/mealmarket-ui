import type { ObjectId } from "mongodb"

export class GroupMember {

    static readonly COLLECTION_NAME = "group_members"

    _id?: ObjectId
    groupId: string
    userId: string
    role: "owner" | "member"
    joinedAt: Date

    constructor(
        groupId: string,
        userId: string,
        role: "owner" | "member",
        joinedAt?: Date,
        _id?: ObjectId,
    ) {
        this._id = _id
        this.groupId = groupId
        this.userId = userId
        this.role = role
        this.joinedAt = joinedAt || new Date()
    }

    toJSON() {
        return {
            id: this._id?.toString(),
            groupId: this.groupId,
            userId: this.userId,
            role: this.role,
            joinedAt: this.joinedAt,
        }
    }
}
