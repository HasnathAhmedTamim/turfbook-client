import { OwnerTurfEditor } from "@/components/owner/owner-turf-editor";

export default async function EditOwnerTurfPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <OwnerTurfEditor turfId={id} basePath="/owner/turfs" />;
}
