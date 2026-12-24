import { RoleHome } from "@/components/auth/role-home";
import { Footer } from "@/components/layout/footer";
import { Navbar } from "@/components/layout/navbar";

export default function OwnerPage() {
  return (
    <>
      <Navbar />
      <main className="mx-auto flex min-h-full w-full max-w-3xl flex-1 flex-col justify-center px-6 py-16">
        <RoleHome allowedRole="OWNER" title="Owner dashboard" />
      </main>
      <Footer />
    </>
  );
}
