import { AdminDashboard } from "@/components/dashboards/admin-dashboard";
import { Footer } from "@/components/layout/footer";
import { Navbar } from "@/components/layout/navbar";

export default function AdminPage() {
  return (
    <>
      <Navbar />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-12 sm:px-6">
        <AdminDashboard />
      </main>
      <Footer />
    </>
  );
}
