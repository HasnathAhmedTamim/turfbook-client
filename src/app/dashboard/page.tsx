import { RoleDashboard } from "@/components/dashboards/role-dashboard";
import { Footer } from "@/components/layout/footer";
import { Navbar } from "@/components/layout/navbar";

export default function DashboardPage() {
  return (
    <>
      <Navbar />
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-12 sm:px-6">
        <RoleDashboard role="PLAYER" />
      </main>
      <Footer />
    </>
  );
}
