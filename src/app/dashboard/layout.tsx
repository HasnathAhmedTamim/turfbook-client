import type { ReactNode } from "react";
import { RoleLayout } from "@/components/layout/role-layout";

export default function PlayerLayout({ children }: { children: ReactNode }) {
  return <RoleLayout allowed={["PLAYER"]}>{children}</RoleLayout>;
}
