"use client";

import { useEffect, useMemo, useState } from "react";
import { Ban, Search, ShieldCheck } from "lucide-react";
import { useDashboardUser } from "@/components/layout/role-layout";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Actions, Table, TableSkeleton, Td, Th, THead, Tr } from "@/components/ui/data-table";
import { IconButton } from "@/components/ui/icon-button";
import { Input } from "@/components/ui/input";
import { EmptyState, ErrorNote, PageHeader } from "@/components/ui/page-kit";
import { Pagination } from "@/components/ui/pagination";
import {
  AdminUser,
  getAdminUsers,
  updateAdminUserBlock,
  updateAdminUserRole,
} from "@/lib/dashboards";

const PAGE_SIZE = 8;
const roles: AdminUser["role"][] = ["PLAYER", "OWNER", "ADMIN"];

export function AdminUsers() {
  const me = useDashboardUser();
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [actingId, setActingId] = useState("");
  const [query, setQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState<AdminUser["role"] | "ALL">("ALL");
  const [page, setPage] = useState(1);
  const [blockTarget, setBlockTarget] = useState<AdminUser | null>(null);

  useEffect(() => {
    getAdminUsers()
      .then(setUsers)
      .catch((err) => setError(err instanceof Error ? err.message : "Could not load users"))
      .finally(() => setLoading(false));
  }, []);

  const visible = useMemo(() => {
    const term = query.trim().toLowerCase();
    return users.filter(
      (user) =>
        (roleFilter === "ALL" || user.role === roleFilter) &&
        (!term || user.name.toLowerCase().includes(term) || user.email.toLowerCase().includes(term))
    );
  }, [users, query, roleFilter]);

  const totalPages = Math.max(1, Math.ceil(visible.length / PAGE_SIZE));
  const paged = visible.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  async function changeRole(user: AdminUser, role: AdminUser["role"]) {
    if (role === user.role) return;
    setActingId(user.id);
    setError("");
    try {
      const updated = await updateAdminUserRole(user.id, role);
      setUsers((current) => current.map((item) => (item.id === user.id ? updated : item)));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not change this role");
    } finally {
      setActingId("");
    }
  }

  async function setBlocked(user: AdminUser, isBlocked: boolean) {
    setActingId(user.id);
    setError("");
    try {
      const updated = await updateAdminUserBlock(user.id, isBlocked);
      setUsers((current) => current.map((item) => (item.id === user.id ? updated : item)));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update this user");
    } finally {
      setActingId("");
      setBlockTarget(null);
    }
  }

  return (
    <>
      <PageHeader
        title="Users"
        description="Change a user's role or block an account. You cannot change your own role."
      />
      <ErrorNote message={error} />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1 sm:max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setPage(1);
            }}
            placeholder="Search name or email"
            aria-label="Search users"
            className="pl-9"
          />
        </div>
        <div className="flex gap-2" role="tablist" aria-label="Filter by role">
          {(["ALL", ...roles] as const).map((role) => (
            <button
              key={role}
              type="button"
              role="tab"
              aria-selected={roleFilter === role}
              onClick={() => {
                setRoleFilter(role);
                setPage(1);
              }}
              className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${
                roleFilter === role
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border text-muted-foreground hover:text-foreground"
              }`}
            >
              {role === "ALL" ? "All" : role.charAt(0) + role.slice(1).toLowerCase()}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <TableSkeleton />
      ) : visible.length === 0 ? (
        <EmptyState icon={Search} title="No users match" description="Try a different search or filter." />
      ) : (
        <>
          <Table minWidth={820}>
            <THead>
              <Th>User</Th>
              <Th hide="md">Role</Th>
              <Th hide="md">Joined</Th>
              <Th hide="md">Status</Th>
              <Th align="right">Actions</Th>
            </THead>
            <tbody>
              {paged.map((user) => {
                const isMe = user.id === me.id;
                return (
                  <Tr key={user.id}>
                    <Td>
                      <div className="flex max-w-[9rem] items-center gap-2 sm:max-w-xs sm:gap-3">
                        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/15 text-xs font-semibold text-primary">
                          {user.name.slice(0, 1).toUpperCase()}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate font-medium">
                            {user.name}
                            {isMe ? <span className="ml-2 text-xs text-muted-foreground">(you)</span> : null}
                          </p>
                          <p className="truncate text-xs text-muted-foreground">{user.email}</p>
                          <div className="mt-1.5 flex flex-wrap items-center gap-2 md:hidden">
                            <StatusPill blocked={user.isBlocked} />
                            <RoleSelect
                              user={user}
                              disabled={isMe || actingId === user.id}
                              onChange={(role) => changeRole(user, role)}
                            />
                          </div>
                        </div>
                      </div>
                    </Td>
                    <Td hide="md">
                      <RoleSelect
                        user={user}
                        disabled={isMe || actingId === user.id}
                        onChange={(role) => changeRole(user, role)}
                      />
                    </Td>
                    <Td hide="md" className="whitespace-nowrap text-muted-foreground">
                      {new Date(user.createdAt).toLocaleDateString("en-GB", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      })}
                    </Td>
                    <Td hide="md">
                      <StatusPill blocked={user.isBlocked} />
                    </Td>
                    <Td align="right">
                      <Actions>
                        {user.isBlocked ? (
                          <IconButton
                            icon={ShieldCheck}
                            label="Unblock user"
                            variant="outline"
                            disabled={isMe || actingId === user.id}
                            onClick={() => setBlocked(user, false)}
                          />
                        ) : (
                          <IconButton
                            icon={Ban}
                            label="Block user"
                            variant="destructive"
                            disabled={isMe || actingId === user.id}
                            onClick={() => setBlockTarget(user)}
                          />
                        )}
                      </Actions>
                    </Td>
                  </Tr>
                );
              })}
            </tbody>
          </Table>
          <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
        </>
      )}

      <ConfirmDialog
        open={Boolean(blockTarget)}
        title={`Block ${blockTarget?.name ?? "this user"}?`}
        description="They will not be able to sign in or use their account until you unblock them."
        confirmLabel="Block user"
        destructive
        loading={Boolean(blockTarget && actingId === blockTarget.id)}
        onConfirm={() => blockTarget && setBlocked(blockTarget, true)}
        onClose={() => setBlockTarget(null)}
      />
    </>
  );
}

function StatusPill({ blocked }: { blocked: boolean }) {
  return blocked ? (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-red-500/10 px-2.5 py-1 text-xs font-medium text-red-400 ring-1 ring-inset ring-red-500/25">
      <Ban className="size-3.5" /> Blocked
    </span>
  ) : (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-400 ring-1 ring-inset ring-emerald-500/25">
      <ShieldCheck className="size-3.5" /> Active
    </span>
  );
}

function RoleSelect({
  user,
  disabled,
  onChange,
}: {
  user: AdminUser;
  disabled: boolean;
  onChange: (role: AdminUser["role"]) => void;
}) {
  return (
    <select
      aria-label={`Role for ${user.name}`}
      value={user.role}
      disabled={disabled}
      onChange={(event) => onChange(event.target.value as AdminUser["role"])}
      className="h-9 rounded-lg border border-border bg-background px-2 text-sm transition-colors hover:border-primary/50 disabled:opacity-50"
    >
      {roles.map((role) => (
        <option key={role} value={role}>
          {role.charAt(0) + role.slice(1).toLowerCase()}
        </option>
      ))}
    </select>
  );
}
