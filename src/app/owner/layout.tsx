import type { ReactNode } from "react";
import { RoleLayout } from "@/components/layout/role-layout";

export default function OwnerLayout({ children }: { children: ReactNode }) {
  return <RoleLayout allowed={["OWNER"]}>{children}</RoleLayout>;
}
