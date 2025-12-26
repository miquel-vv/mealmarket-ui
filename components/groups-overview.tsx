"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Plus, Users, Crown, Check, X } from "lucide-react"
import Link from "next/link"

// Mock data - replace with real data from your backend
/*
const mockGroups = [
  { id: "1", name: "Family Groceries", role: "owner", memberCount: 4 },
  { id: "2", name: "Roommates", role: "member", memberCount: 3 },
]

const mockInvitations = [{ id: "3", name: "Office Snacks", invitedBy: "John Doe", memberCount: 8 }]
*/

interface Group {
    id: string
    name: string
    role: "owner" | "member"
    memberCount: number
    hasInvitation: boolean
}

interface Invitation {
    id: string
    groupId: string
    name: string
    invitedBy: string
    memberCount: number
    role: "owner" | "member"
}

export function GroupsOverview() {
    const [groups, setGroups] = useState<Group[]>([])
    const [invitations, setInvitations] = useState<Invitation[]>([])
    const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false)
    const [newGroupName, setNewGroupName] = useState("")
    const [isLoading, setIsLoading] = useState(true)


    useEffect(() => {
        fetchGroups()
        fetchInvitations()
    }, [])

    const fetchGroups = async () => {
        try {
            const response = await fetch("/api/groups", {
                headers: {
                    "x-user-id": "demo-user",
                    "x-user-name": "Demo User",
                    "x-user-email": "demo@example.com",
                },
            })
            if (response.ok) {
                const data = await response.json()
                setGroups(data)
            }
        } catch (error) {
            console.error("[v0] Error fetching groups:", error)
        } finally {
            setIsLoading(false)
        }
    }

    const fetchInvitations = async () => {
        try {
            const response = await fetch("/api/invitations", {
                headers: {
                    "x-user-email": "demo@example.com",
                },
            })
            if (response.ok) {
                const data = await response.json()
                setInvitations(data)
            }
        } catch (error) {
            console.error("[v0] Error fetching invitations:", error)
        }
    }

    const handleCreateGroup = async () => {
        if (newGroupName.trim()) {
            try {
                const response = await fetch("/api/groups", {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        "x-user-id": "demo-user",
                        "x-user-name": "Demo User",
                        "x-user-email": "demo@example.com",
                    },
                    body: JSON.stringify({ name: newGroupName.trim() }),
                })

                if (response.ok) {
                    const newGroup = await response.json()
                    setGroups([...groups, newGroup])
                    setNewGroupName("")
                    setIsCreateDialogOpen(false)
                }
            } catch (error) {
                console.error("[v0] Error creating group:", error)
            }
        }
    }

    const handleAcceptInvitation = async (invitationId: string) => {
        try {
            const response = await fetch(`/api/invitations/${invitationId}`, {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                    "x-user-id": "demo-user",
                    "x-user-name": "Demo User",
                    "x-user-email": "demo@example.com",
                },
                body: JSON.stringify({ action: "accept" }),
            })

            if (response.ok) {
                setInvitations(invitations.filter((inv) => inv.id !== invitationId))
                fetchGroups()
            }
        } catch (error) {
            console.error("[v0] Error accepting invitation:", error)
        }
    }

    const handleDeclineInvitation = async (invitationId: string) => {
        try {
            const response = await fetch(`/api/invitations/${invitationId}`, {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                    "x-user-email": "demo@example.com",
                },
                body: JSON.stringify({ action: "decline" }),
            })

            if (response.ok) {
                setInvitations(invitations.filter((inv) => inv.id !== invitationId))
            }
        } catch (error) {
            console.error("[v0] Error declining invitation:", error)
        }
    }

    if (isLoading) {
        return (
            <div className="container mx-auto px-4 py-8 max-w-4xl">
                <div className="text-center">
                    <p className="text-muted-foreground">Loading groups...</p>
                </div>
            </div>
        )
    }

    return (
        <div className="container mx-auto px-4 py-8 max-w-4xl">
            {/* Header */}
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-foreground mb-2">MealMarket Groups</h1>
                <p className="text-muted-foreground">
                    Manage your grocery shopping groups and collaborate with family and friends.
                </p>
            </div>

            {/* Invitations Section */}
            {invitations.length > 0 && (
                <div className="mb-8">
                    <h2 className="text-xl font-semibold text-foreground mb-4">Pending Invitations</h2>
                    <div className="space-y-3">
                        {invitations.map((invitation) => (
                            <Card key={invitation.id} className="border-green-200 bg-green-50">
                                <CardContent className="p-4">
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-3">
                                            <Users className="h-5 w-5 text-green-600" />
                                            <div>
                                                <h3 className="font-medium text-foreground">{invitation.name}</h3>
                                                <p className="text-sm text-muted-foreground">
                                                    Invited by {invitation.invitedBy} • {invitation.memberCount} members
                                                </p>
                                            </div>
                                        </div>
                                        <div className="flex gap-2">
                                            <Button
                                                size="sm"
                                                onClick={() => handleAcceptInvitation(invitation.id)}
                                                className="bg-green-600 hover:bg-green-700 text-white"
                                            >
                                                <Check className="h-4 w-4 mr-1" />
                                                Accept
                                            </Button>
                                            <Button
                                                size="sm"
                                                variant="outline"
                                                onClick={() => handleDeclineInvitation(invitation.id)}
                                                className="border-red-200 text-red-600 hover:bg-red-50"
                                            >
                                                <X className="h-4 w-4 mr-1" />
                                                Decline
                                            </Button>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                </div>
            )}

            {/* Groups Section */}
            <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold text-foreground">Your Groups</h2>
                <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
                    <DialogTrigger asChild>
                        <Button className="bg-green-600 hover:bg-green-700 text-white">
                            <Plus className="h-4 w-4 mr-2" />
                            Create Group
                        </Button>
                    </DialogTrigger>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>Create New Group</DialogTitle>
                            <DialogDescription>Create a new grocery shopping group and invite others to join.</DialogDescription>
                        </DialogHeader>
                        <div className="space-y-4 py-4">
                            <div>
                                <Label htmlFor="groupName">Group Name</Label>
                                <Input
                                    id="groupName"
                                    placeholder="e.g., Family Groceries, Roommates"
                                    value={newGroupName}
                                    onChange={(e) => setNewGroupName(e.target.value)}
                                    onKeyDown={(e) => e.key === "Enter" && handleCreateGroup()}
                                />
                            </div>
                        </div>
                        <DialogFooter>
                            <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                                Cancel
                            </Button>
                            <Button
                                onClick={handleCreateGroup}
                                disabled={!newGroupName.trim()}
                                className="bg-green-600 hover:bg-green-700 text-white"
                            >
                                Create Group
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            </div>

            {/* Groups Grid */}
            {groups.length === 0 ? (
                <Card className="text-center py-12">
                    <CardContent>
                        <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                        <h3 className="text-lg font-medium text-foreground mb-2">No groups yet</h3>
                        <p className="text-muted-foreground mb-4">Create your first group to start shopping together.</p>
                        <Button onClick={() => setIsCreateDialogOpen(true)} className="bg-green-600 hover:bg-green-700 text-white">
                            <Plus className="h-4 w-4 mr-2" />
                            Create Your First Group
                        </Button>
                    </CardContent>
                </Card>
            ) : (
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {groups.map((group) => (
                        <Link key={group.id} href={`/groups/${group.id}`}>
                            <Card className="hover:shadow-md transition-shadow cursor-pointer border-green-100 hover:border-green-200">
                                <CardHeader className="pb-3">
                                    <div className="flex items-center justify-between">
                                        <CardTitle className="text-lg text-foreground">{group.name}</CardTitle>
                                        {group.role === "owner" && (
                                            <Badge variant="secondary" className="bg-green-100 text-green-700 border-green-200">
                                                <Crown className="h-3 w-3 mr-1" />
                                                Owner
                                            </Badge>
                                        )}
                                    </div>
                                </CardHeader>
                                <CardContent>
                                    <div className="flex items-center text-sm text-muted-foreground">
                                        <Users className="h-4 w-4 mr-2" />
                                        {group.memberCount} {group.memberCount === 1 ? "member" : "members"}
                                    </div>
                                </CardContent>
                            </Card>
                        </Link>
                    ))}
                </div>
            )}
        </div>
    )
}
