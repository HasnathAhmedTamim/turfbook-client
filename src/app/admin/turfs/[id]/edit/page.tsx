import { OwnerTurfEditor } from "@/components/owner/owner-turf-editor";

export default async function AdminEditTurfPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <OwnerTurfEditor turfId={id} basePath="/admin/turfs" />;
}
