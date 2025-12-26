import { GroupDetails } from "@/components/group-details"

interface GroupPageProps {
  params: Promise<{ id: string }>
}

export default async function GroupPage({ params }: GroupPageProps) {
  const { id } = await params

  return (
    <main className="min-h-screen bg-background">
      <GroupDetails groupId={id} />
    </main>
  )
}
