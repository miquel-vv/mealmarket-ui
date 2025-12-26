import type { ObjectId } from "mongodb"

export class Group {

    static readonly COLLECTION_NAME = "groups"

    _id?: ObjectId
    name: string
    createdBy: string
    createdAt: Date
    updatedAt: Date

    constructor(name: string, createdBy: string, createdAt?: Date, updatedAt?: Date, _id?: ObjectId) {
        this._id = _id
        this.name = name
        this.createdBy = createdBy
        this.createdAt = createdAt || new Date()
        this.updatedAt = updatedAt || new Date()
    }

    toJSON() {
        return {
            id: this._id?.toString(),
            name: this.name,
            createdBy: this.createdBy,
            createdAt: this.createdAt,
            updatedAt: this.updatedAt,
        }
    }
}
