import { Suspense } from "react";
import { RegisterForm } from "@/components/auth/register-form";
import { Footer } from "@/components/layout/footer";
import { Navbar } from "@/components/layout/navbar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function RegisterPage() {
  return (
    <>
      <Navbar />
      <main className="mx-auto flex min-h-full w-full max-w-md flex-1 flex-col justify-center px-6 py-16">
        <Card>
          <CardHeader>
            <CardTitle>Create your TurfBook account</CardTitle>
          </CardHeader>
          <CardContent>
            <Suspense fallback={<p className="text-sm text-muted-foreground">Loading form...</p>}>
              <RegisterForm />
            </Suspense>
          </CardContent>
        </Card>
      </main>
      <Footer />
    </>
  );
}
