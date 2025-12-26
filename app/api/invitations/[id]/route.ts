import { type NextRequest, NextResponse } from "next/server"
import { InvitationService } from "@/app/services/invitation-service"

export async function PATCH(request: NextRequest, { params }: { params: { id: string } }) {
    try {
        const userId = request.headers.get("x-user-id") || "demo-user"
        const userName = request.headers.get("x-user-name") || "Demo User"
        const userEmail = request.headers.get("x-user-email") || "demo@example.com"
        const { id } = params
        const { action } = await request.json()

        const success =
            action === "accept"
                ? await InvitationService.acceptInvitation(id, userId, userName)
                : await InvitationService.declineInvitation(id, userEmail)

        if (!success) {
            return NextResponse.json({ error: "Failed to process invitation" }, { status: 400 })
        }

        return NextResponse.json({ success: true })
    } catch (error) {
        if ((error as Error).message.includes("not for you")) {
            return NextResponse.json({ error: (error as Error).message }, { status: 403 })
        }
        console.error("Error processing invitation:", error)
        return NextResponse.json({ error: "Failed to process invitation" }, { status: 500 })
    }
}
