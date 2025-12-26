import type { ObjectId } from "mongodb"

export class User {

    static readonly COLLECTION_NAME = "users"

    _id?: ObjectId
    email: string
    name: string
    createdAt: Date
    updatedAt: Date

    constructor(email: string, name: string, createdAt?: Date, updatedAt?: Date, _id?: ObjectId) {
        this._id = _id
        this.email = email
        this.name = name
        this.createdAt = createdAt || new Date()
        this.updatedAt = updatedAt || new Date()
    }

    toJSON() {
        return {
            id: this._id?.toString(),
            email: this.email,
            name: this.name,
            createdAt: this.createdAt,
            updatedAt: this.updatedAt,
        }
    }
}
