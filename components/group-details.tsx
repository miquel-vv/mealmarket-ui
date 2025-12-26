"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { ArrowLeft, Users, Crown, UserPlus, Edit, Trash2, Mail, MoreVertical } from "lucide-react"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import Link from "next/link"
import { useRouter } from "next/navigation"

interface GroupDetailsProps {
    groupId: string
}

interface Member {
    id: string
    name: string
    email: string
    role: "owner" | "member"
}

interface GroupData {
    id: string
    name: string
    role: "owner" | "member"
    members: Member[]
}

// Mock data - replace with real data from your backend
/*const mockGroupData = {
  "1": {
    id: "1",
    name: "Family Groceries",
    role: "owner",
    members: [
      { id: "1", name: "You", email: "you@example.com", role: "owner" },
      { id: "2", name: "Sarah Johnson", email: "sarah@example.com", role: "member" },
      { id: "3", name: "Mike Johnson", email: "mike@example.com", role: "member" },
      { id: "4", name: "Emma Johnson", email: "emma@example.com", role: "owner" },
    ],
  },
  "2": {
    id: "2",
    name: "Roommates",
    role: "member",
    members: [
      { id: "5", name: "Alex Chen", email: "alex@example.com", role: "owner" },
      { id: "6", name: "You", email: "you@example.com", role: "member" },
      { id: "7", name: "Jordan Smith", email: "jordan@example.com", role: "member" },
    ],
  },
}
*/

export function GroupDetails({ groupId }: GroupDetailsProps) {
    const router = useRouter()
    const [group, setGroup] = useState<GroupData | null>(null)
    const [isInviteDialogOpen, setIsInviteDialogOpen] = useState(false)
    const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
    const [inviteEmail, setInviteEmail] = useState("")
    const [inviteRole, setInviteRole] = useState("member")
    const [editedGroupName, setEditedGroupName] = useState("")
    const [isLoading, setIsLoading] = useState(true)

    useEffect(() => {
        fetchGroup()
    }, [groupId])

    const fetchGroup = async () => {
        try {
            const response = await fetch(`/api/groups/${groupId}`, {
                headers: {
                    "x-user-id": "demo-user",
                },
            })
            if (response.ok) {
                const data = await response.json()
                setGroup(data)
                setEditedGroupName(data.name)
            }
        } catch (error) {
            console.error("[v0] Error fetching group:", error)
        } finally {
            setIsLoading(false)
        }
    }

    if (isLoading) {
        return (
            <div className="container mx-auto px-4 py-8 max-w-4xl">
                <div className="text-center">
                    <p className="text-muted-foreground">Loading group...</p>
                </div>
            </div>
        )
    }

    if (!group) {
        return (
            <div className="container mx-auto px-4 py-8 max-w-4xl">
                <div className="text-center">
                    <h1 className="text-2xl font-bold text-foreground mb-4">Group not found</h1>
                    <Link href="/">
                        <Button variant="outline">
                            <ArrowLeft className="h-4 w-4 mr-2" />
                            Back to Groups
                        </Button>
                    </Link>
                </div>
            </div>
        )
    }

    const isOwner = group.role === "owner"
    const currentUser = group.members.find((member) => member.name === "Demo User")

    const handleInviteMember = async () => {
        if (inviteEmail.trim()) {
            try {
                const response = await fetch("/api/invitations", {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        "x-user-id": "demo-user",
                        "x-user-name": "Demo User",
                    },
                    body: JSON.stringify({
                        groupId: group.id,
                        email: inviteEmail.trim(),
                        role: inviteRole,
                    }),
                })

                if (response.ok) {
                    setInviteEmail("")
                    setInviteRole("member")
                    setIsInviteDialogOpen(false)
                }
            } catch (error) {
                console.log("Error inviting member: ", error)
            }
        }
    }

    const handleUpdateGroupName = async () => {
        if (editedGroupName.trim() && editedGroupName !== group.name) {
            try {
                const response = await fetch(`/api/groups/${group.id}`, {
                    method: "PATCH",
                    headers: {
                        "Content-Type": "application/json",
                        "x-user-id": "demo-user",
                    },
                    body: JSON.stringify({ name: editedGroupName.trim() }),
                })

                if (response.ok) {
                    setGroup({ ...group, name: editedGroupName.trim() })
                    setIsEditDialogOpen(false)
                }
            } catch (error) {
                console.error("[v0] Error updating group name:", error)
            }
        }
    }

    const handlePromoteToOwner = async (memberId: string) => {
        try {
            const response = await fetch(`/api/groups/${group.id}/members`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "x-user-id": "demo-user",
                },
                body: JSON.stringify({ memberId, action: "promote" }),
            })

            if (response.ok) {
                setGroup({
                    ...group,
                    members: group.members.map((member) => (member.id === memberId ? { ...member, role: "owner" } : member)),
                })
            }
        } catch (error) {
            console.error("[v0] Error promoting member:", error)
        }
    }

    const handleDeleteGroup = async () => {
        try {
            const response = await fetch(`/api/groups/${group.id}`, {
                method: "DELETE",
                headers: {
                    "x-user-id": "demo-user",
                },
            })

            if (response.ok) {
                router.push("/")
            }
        } catch (error) {
            console.error("[v0] Error deleting group:", error)
        }
    }

    return (
        <div className="container mx-auto px-4 py-8 max-w-4xl">
            {/* Header */}
            <div className="flex items-center gap-4 mb-8">
                <Link href="/">
                    <Button variant="outline" size="sm">
                        <ArrowLeft className="h-4 w-4 mr-2" />
                        Back
                    </Button>
                </Link>
                <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                        <h1 className="text-3xl font-bold text-foreground">{group.name}</h1>
                        {isOwner && (
                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => {
                                    setEditedGroupName(group.name)
                                    setIsEditDialogOpen(true)
                                }}
                            >
                                <Edit className="h-4 w-4" />
                            </Button>
                        )}
                    </div>
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        <div className="flex items-center gap-1">
                            <Users className="h-4 w-4" />
                            {group.members.length} members
                        </div>
                        <Badge
                            variant={isOwner ? "default" : "secondary"}
                            className={isOwner ? "bg-green-100 text-green-700 border-green-200" : ""}
                        >
                            {isOwner ? (
                                <>
                                    <Crown className="h-3 w-3 mr-1" />
                                    Owner
                                </>
                            ) : (
                                "Member"
                            )}
                        </Badge>
                    </div>
                </div>
                {isOwner && (
                    <div className="flex gap-2">
                        <Dialog open={isInviteDialogOpen} onOpenChange={setIsInviteDialogOpen}>
                            <DialogTrigger asChild>
                                <Button className="bg-green-600 hover:bg-green-700 text-white">
                                    <UserPlus className="h-4 w-4 mr-2" />
                                    Invite Member
                                </Button>
                            </DialogTrigger>
                            <DialogContent>
                                <DialogHeader>
                                    <DialogTitle>Invite New Member</DialogTitle>
                                    <DialogDescription>Send an invitation to join "{group.name}".</DialogDescription>
                                </DialogHeader>
                                <div className="space-y-4 py-4">
                                    <div>
                                        <Label htmlFor="inviteEmail">Email Address</Label>
                                        <Input
                                            id="inviteEmail"
                                            type="email"
                                            placeholder="member@example.com"
                                            value={inviteEmail}
                                            onChange={(e) => setInviteEmail(e.target.value)}
                                        />
                                    </div>
                                    <div>
                                        <Label htmlFor="inviteRole">Role</Label>
                                        <Select value={inviteRole} onValueChange={setInviteRole}>
                                            <SelectTrigger>
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="member">Member</SelectItem>
                                                <SelectItem value="owner">Owner</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                </div>
                                <DialogFooter>
                                    <Button variant="outline" onClick={() => setIsInviteDialogOpen(false)}>
                                        Cancel
                                    </Button>
                                    <Button
                                        onClick={handleInviteMember}
                                        disabled={!inviteEmail.trim()}
                                        className="bg-green-600 hover:bg-green-700 text-white"
                                    >
                                        <Mail className="h-4 w-4 mr-2" />
                                        Send Invitation
                                    </Button>
                                </DialogFooter>
                            </DialogContent>
                        </Dialog>

                        <AlertDialog>
                            <AlertDialogTrigger asChild>
                                <Button variant="outline" className="border-red-200 text-red-600 hover:bg-red-50 bg-transparent">
                                    <Trash2 className="h-4 w-4 mr-2" />
                                    Delete Group
                                </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                                <AlertDialogHeader>
                                    <AlertDialogTitle>Delete Group</AlertDialogTitle>
                                    <AlertDialogDescription>
                                        Are you sure you want to delete "{group.name}"? This action cannot be undone and all group data will
                                        be permanently removed.
                                    </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                                    <AlertDialogAction onClick={handleDeleteGroup} className="bg-red-600 hover:bg-red-700 text-white">
                                        Delete Group
                                    </AlertDialogAction>
                                </AlertDialogFooter>
                            </AlertDialogContent>
                        </AlertDialog>
                    </div>
                )}
            </div>

            {/* Members List */}
            <Card>
                <CardHeader>
                    <CardTitle>Group Members</CardTitle>
                    <CardDescription>Manage who has access to this grocery shopping group.</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="space-y-4">
                        {group.members.map((member) => (
                            <div key={member.id} className="flex items-center justify-between p-4 border rounded-lg">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                                        <span className="text-green-700 font-medium">{member.name.charAt(0).toUpperCase()}</span>
                                    </div>
                                    <div>
                                        <p className="font-medium text-foreground">{member.name}</p>
                                        <p className="text-sm text-muted-foreground">{member.email}</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-2">
                                    <Badge
                                        variant={member.role === "owner" ? "default" : "secondary"}
                                        className={member.role === "owner" ? "bg-green-100 text-green-700 border-green-200" : ""}
                                    >
                                        {member.role === "owner" && <Crown className="h-3 w-3 mr-1" />}
                                        {member.role === "owner" ? "Owner" : "Member"}
                                    </Badge>
                                    {isOwner && member.name !== "Demo User" && member.role === "member" && (
                                        <DropdownMenu>
                                            <DropdownMenuTrigger asChild>
                                                <Button variant="ghost" size="sm">
                                                    <MoreVertical className="h-4 w-4" />
                                                </Button>
                                            </DropdownMenuTrigger>
                                            <DropdownMenuContent align="end">
                                                <DropdownMenuItem onClick={() => handlePromoteToOwner(member.id)}>
                                                    <Crown className="h-4 w-4 mr-2" />
                                                    Promote to Owner
                                                </DropdownMenuItem>
                                            </DropdownMenuContent>
                                        </DropdownMenu>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                </CardContent>
            </Card>

            {/* Edit Group Name Dialog */}
            <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Edit Group Name</DialogTitle>
                        <DialogDescription>Update the name of your group.</DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                        <div>
                            <Label htmlFor="editGroupName">Group Name</Label>
                            <Input
                                id="editGroupName"
                                value={editedGroupName}
                                onChange={(e) => setEditedGroupName(e.target.value)}
                                onKeyDown={(e) => e.key === "Enter" && handleUpdateGroupName()}
                            />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>
                            Cancel
                        </Button>
                        <Button
                            onClick={handleUpdateGroupName}
                            disabled={!editedGroupName.trim() || editedGroupName === group.name}
                            className="bg-green-600 hover:bg-green-700 text-white"
                        >
                            Update Name
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    )
}
