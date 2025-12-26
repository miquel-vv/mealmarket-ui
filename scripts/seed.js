const { MongoClient } = require("mongodb")

const MONGODB_URI = process.env.MONGODB_URI

if (!MONGODB_URI) {
    throw new Error('Invalid/Missing environment variable: "MONGODB_URI"')
}

async function seed() {
    const client = new MongoClient(MONGODB_URI)

    try {
        await client.connect()
        const db = client.db("mealmarket")

        // Clear existing data
        console.log("Clearing existing collections...")
        await db.collection("users").deleteMany({})
        await db.collection("groups").deleteMany({})
        await db.collection("group_members").deleteMany({})
        await db.collection("group_invitations").deleteMany({})

        // Sample data
        const now = new Date()
        const userId2 = "user_002"
        const userId3 = "user_003"

        // Create sample groups
        const groupsResult = await db.collection("groups").insertMany([
            {
                name: "Family Grocery",
                createdBy: "demo-user",
                createdAt: now,
                updatedAt: now,
            },
            {
                name: "Roommates Shopping",
                createdBy: "demo-user",
                createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
                updatedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
            },
            {
                name: "Office Kitchen Supplies",
                createdBy: userId3,
                createdAt: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000),
                updatedAt: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000),
            },
        ])

        const groupIds = Object.values(groupsResult.insertedIds)

        // Create sample members
        await db.collection("group_members").insertMany([
            {
                groupId: groupIds[0].toString(),
                userId: "demo-user",
                userName: "Demo User",
                userEmail: "demo-user@example.com",
                role: "owner",
                joinedAt: now,
            },
            {
                groupId: groupIds[0].toString(),
                userId: userId2,
                userName: "Jane Smith",
                userEmail: "jane@example.com",
                role: "member",
                joinedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
            },
            {
                groupId: groupIds[1].toString(),
                userId: "demo-user",
                userName: "Demo User",
                userEmail: "demo-user@example.com",
                role: "owner",
                joinedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
            },
            {
                groupId: groupIds[1].toString(),
                userId: userId3,
                userName: "Bob Johnson",
                userEmail: "bob@example.com",
                role: "member",
                joinedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
            },
            {
                groupId: groupIds[2].toString(),
                userId: userId3,
                userName: "Bob Johnson",
                userEmail: "bob@example.com",
                role: "owner",
                joinedAt: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000),
            },
            {
                groupId: groupIds[2].toString(),
                userId: "demo-user",
                userName: "Demo User",
                userEmail: "demo-user@example.com",
                role: "member",
                joinedAt: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000),
            },
        ])

        // Create sample invitations
        await db.collection("group_invitations").insertMany([
            {
                groupId: groupIds[0].toString(),
                groupName: "Family Grocery",
                invitedBy: "demo-user",
                invitedByName: "Demo User",
                invitedEmail: "alice@example.com",
                role: "member",
                status: "pending",
                createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
            },
        ])

        console.log("Database seeded successfully!")
        console.log(`Created ${groupIds.length} groups with members and invitations`)
    } catch (error) {
        console.error("Error seeding database:", error)
        process.exit(1)
    } finally {
        await client.close()
    }
}

seed()
