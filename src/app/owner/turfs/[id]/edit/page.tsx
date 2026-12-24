import { Suspense } from "react";
import { OwnerTurfEditor } from "@/components/owner/owner-turf-editor";
import { Footer } from "@/components/layout/footer";
import { Navbar } from "@/components/layout/navbar";

async function EditOwnerTurf({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <OwnerTurfEditor turfId={id} />;
}

export default function EditOwnerTurfPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <>
      <Navbar />
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-12 sm:px-6">
        <Suspense fallback={<p className="text-sm text-muted-foreground">Loading turf form...</p>}>
          <EditOwnerTurf params={params} />
        </Suspense>
      </main>
      <Footer />
    </>
  );
}
