import { OwnerTurfEditor } from "@/components/owner/owner-turf-editor";
import { Footer } from "@/components/layout/footer";
import { Navbar } from "@/components/layout/navbar";

export default function NewOwnerTurfPage() {
  return (
    <>
      <Navbar />
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-12 sm:px-6">
        <OwnerTurfEditor />
      </main>
      <Footer />
    </>
  );
}
