import { getDatabase } from "@/lib/mongodb"
import { Group } from "@/app/models/group"
import { GroupMember } from "@/app/models/group-member"
import { ObjectId } from "mongodb"
import { GroupInvitation } from "../models/group-invitation"

export class GroupService {
    static async getGroupsByUserId(userId: string): Promise<Group[]> {
        const db = await getDatabase()
        const memberships = await db.collection(GroupMember.COLLECTION_NAME).find({ userId }).toArray()
        const groupIds = memberships.map((m) => new ObjectId(m.groupId))

        const groups = await db
            .collection(Group.COLLECTION_NAME)
            .find({ _id: { $in: groupIds } })
            .toArray()

        return groups.map((doc) => new Group(doc.name, doc.createdBy, doc.createdAt, doc.updatedAt, doc._id))
    }

    static async getGroupById(id: string): Promise<Group | null> {
        if (!ObjectId.isValid(id)) return null
        const db = await getDatabase()
        const doc = await db.collection(Group.COLLECTION_NAME).findOne({ _id: new ObjectId(id) })
        if (!doc) return null
        return new Group(doc.name, doc.createdBy, doc.createdAt, doc.updatedAt, doc._id)
    }

    static async createGroup(name: string, userId: string): Promise<Group> {
        const db = await getDatabase()

        const group = new Group(name.trim(), userId)
        const groupResult = await db.collection(Group.COLLECTION_NAME).insertOne({
            name: group.name,
            createdBy: group.createdBy,
            createdAt: group.createdAt,
            updatedAt: group.updatedAt,
        })

        group._id = groupResult.insertedId

        const member = new GroupMember(group._id.toString(), userId, "owner")
        await db.collection(GroupMember.COLLECTION_NAME).insertOne({
            groupId: member.groupId,
            userId: member.userId,
            role: member.role,
            joinedAt: member.joinedAt,
        })

        return group
    }

    static async updateGroup(id: string, userId: string, name: string): Promise<boolean> {
        if (!ObjectId.isValid(id)) return false
        const db = await getDatabase()

        const membership = await db.collection(GroupMember.COLLECTION_NAME).findOne({ groupId: id, userId })
        if (!membership || membership.role !== "owner") {
            throw new Error("Only owners can update the group")
        }

        const result = await db
            .collection(Group.COLLECTION_NAME)
            .updateOne({ _id: new ObjectId(id) }, { $set: { name: name.trim(), updatedAt: new Date() } })

        return result.matchedCount > 0
    }

    static async deleteGroup(id: string, userId: string): Promise<boolean> {
        if (!ObjectId.isValid(id)) return false
        const db = await getDatabase()

        const membership = await db.collection(GroupMember.COLLECTION_NAME).findOne({ groupId: id, userId })
        if (!membership || membership.role !== "owner") {
            throw new Error("Only owners can delete the group")
        }

        await db.collection(Group.COLLECTION_NAME).deleteOne({ _id: new ObjectId(id) })
        await db.collection(GroupMember.COLLECTION_NAME).deleteMany({ groupId: id })
        await db.collection(GroupInvitation.COLLECTION_NAME).deleteMany({ groupId: id })

        return true
    }

    static async getGroupMembers(groupId: string): Promise<GroupMember[]> {
        const db = await getDatabase()
        const docs = await db.collection(GroupMember.COLLECTION_NAME).find({ groupId }).toArray()
        return docs.map(
            (doc) => new GroupMember(doc.groupId, doc.userId, doc.role, doc.joinedAt, doc._id),
        )
    }

    static async promoteToOwner(groupId: string, userId: string, memberId: string): Promise<boolean> {
        if (!ObjectId.isValid(groupId) || !ObjectId.isValid(memberId)) return false
        const db = await getDatabase()

        const membership = await db.collection(GroupMember.COLLECTION_NAME).findOne({ groupId, userId })
        if (!membership || membership.role !== "owner") {
            throw new Error("Only owners can promote members")
        }

        const result = await db
            .collection(GroupMember.COLLECTION_NAME)
            .updateOne({ _id: new ObjectId(memberId), groupId }, { $set: { role: "owner" } })

        return result.matchedCount > 0
    }
}
