import { getDatabase } from "@/lib/mongodb"
import { User } from "@/app/models/user"
import { ObjectId } from "mongodb"

export class UserService {
    static async getAllUsers(): Promise<User[]> {
        const db = await getDatabase()
        const users = await db.collection("users").find({}).toArray()
        return users.map((doc) => new User(doc.email, doc.name, doc.createdAt, doc.updatedAt, doc._id))
    }

    static async getUserById(id: string): Promise<User | null> {
        if (!ObjectId.isValid(id)) return null
        const db = await getDatabase()
        const doc = await db.collection("users").findOne({ _id: new ObjectId(id) })
        if (!doc) return null
        return new User(doc.email, doc.name, doc.createdAt, doc.updatedAt, doc._id)
    }

    static async getUserByEmail(email: string): Promise<User | null> {
        const db = await getDatabase()
        const doc = await db.collection("users").findOne({ email: email.toLowerCase() })
        if (!doc) return null
        return new User(doc.email, doc.name, doc.createdAt, doc.updatedAt, doc._id)
    }

    static async createUser(email: string, name: string): Promise<User> {
        const db = await getDatabase()
        const existingUser = await this.getUserByEmail(email)
        if (existingUser) {
            throw new Error("User already exists")
        }

        const user = new User(email.toLowerCase(), name)
        const result = await db.collection("users").insertOne({
            email: user.email,
            name: user.name,
            createdAt: user.createdAt,
            updatedAt: user.updatedAt,
        })

        user._id = result.insertedId
        return user
    }

    static async updateUser(id: string, name: string): Promise<boolean> {
        if (!ObjectId.isValid(id)) return false
        const db = await getDatabase()
        const result = await db
            .collection("users")
            .updateOne({ _id: new ObjectId(id) }, { $set: { name, updatedAt: new Date() } })
        return result.matchedCount > 0
    }

    static async deleteUser(id: string): Promise<boolean> {
        if (!ObjectId.isValid(id)) return false
        const db = await getDatabase()
        const result = await db.collection("users").deleteOne({ _id: new ObjectId(id) })
        return result.deletedCount > 0
    }
}
