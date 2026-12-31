"use client";

import { useCallback, useState } from "react";
import { Loader2, ShieldCheck, ShieldX, Users } from "lucide-react";
import { toast } from "sonner";
import { EmptyState, ErrorState, TableSkeleton } from "@/components/dashboard/states";
import { RoleBadge, VerificationBadge } from "@/components/dashboard/status-badge";
import { MobileList, TableWrap, Td, Th } from "@/components/dashboard/table-shell";
import { useAuth } from "@/components/providers/auth-provider";
import { UserAvatar } from "@/components/shared/user-avatar";
import { Button } from "@/components/ui/button";
import { useResource } from "@/hooks/use-resource";
import { ApiClientError } from "@/lib/api/client";
import { getAdminUsers, setOperatorVerification } from "@/lib/api/dashboard";
import { formatHarvestDate } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { AdminUser } from "@/types/dashboard";

const ROLE_FILTERS = [
  { value: "", label: "All roles" },
  { value: "user", label: "Buyers" },
  { value: "operator", label: "Operators" },
  { value: "admin", label: "Admins" },
] as const;

function joinedLabel(createdAt?: string | null): string {
  if (!createdAt) return "—";
  return formatHarvestDate(createdAt);
}

export default function AdminUsersPage() {
  const { token } = useAuth();
  const [role, setRole] = useState("");
  const [busy, setBusy] = useState<string | null>(null);

  const loadUsers = useCallback(
    (signal: AbortSignal) => getAdminUsers(token ?? "", role ? { role } : {}, signal),
    [token, role],
  );
  const { data, error, loading, reload } = useResource(
    token ? `admin-users:${role || "all"}` : null,
    loadUsers,
  );

  if (!token) return null;

  const users = data ?? [];
  const activeFilter = ROLE_FILTERS.find((filter) => filter.value === role);

  const handleVerification = async (target: AdminUser, nextVerified: boolean) => {
    if (busy) return;
    setBusy(`${target.id}:verify`);
    try {
      await setOperatorVerification(target.id, nextVerified, token);
      toast.success(
        nextVerified
          ? `${target.name} is now verified and can create harvest batches.`
          : `${target.name} was unverified and can no longer create batches.`,
      );
    } catch (verifyError) {
      toast.error(
        verifyError instanceof ApiClientError
          ? verifyError.message
          : "Could not update operator verification. Please try again.",
      );
    } finally {
      setBusy(null);
      reload();
    }
  };

  const renderVerification = (user: AdminUser) => {
    if (user.role !== "operator") {
      return <span className="text-xs text-brand-muted">—</span>;
    }
    const isBusy = busy === `${user.id}:verify`;
    return (
      <div className="flex flex-wrap items-center gap-2">
        <VerificationBadge verified={user.isVerified} />
        <Button
          type="button"
          variant={user.isVerified ? "outline" : "default"}
          size="xs"
          className="rounded-full"
          disabled={busy !== null}
          onClick={() => void handleVerification(user, !user.isVerified)}
          data-testid={`verify-user-${user.id}`}
        >
          {isBusy ? (
            <Loader2 className="animate-spin" aria-hidden />
          ) : user.isVerified ? (
            <ShieldX aria-hidden />
          ) : (
            <ShieldCheck aria-hidden />
          )}
          {isBusy ? "Saving..." : user.isVerified ? "Unverify" : "Verify"}
        </Button>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <div>
        <span className="eyebrow">Manage Users</span>
        <h1 className="mt-1.5 font-display text-3xl font-semibold text-brand-forest sm:text-4xl">
          People on KrishiHaat
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-brand-muted">
          Review every buyer, operator and admin account. Verifying an operator unlocks batch creation
          for their farm; unverifying blocks new batches immediately.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter users by role">
        {ROLE_FILTERS.map((filter) => {
          const isActive = role === filter.value;
          return (
            <button
              key={filter.value || "all"}
              type="button"
              data-testid={`user-role-filter-${filter.value || "all"}`}
              aria-pressed={isActive}
              onClick={() => setRole(filter.value)}
              className={cn(
                "inline-flex h-9 cursor-pointer items-center rounded-full border px-4 text-xs font-semibold transition-colors",
                isActive
                  ? "border-brand-forest bg-brand-forest text-brand-cream shadow-soft"
                  : "border-brand-line-strong bg-white text-brand-forest hover:border-brand-leaf/50 hover:bg-brand-leaf-soft/60",
              )}
            >
              {filter.label}
            </button>
          );
        })}
      </div>

      {!loading && !error && data && (
        <p className="text-xs font-semibold tracking-wide text-brand-muted" data-testid="users-count">
          {users.length} {users.length === 1 ? "account" : "accounts"}
          {role ? ` with role “${activeFilter?.label ?? role}”` : " in total"}
        </p>
      )}

      {error && <ErrorState message={error} onRetry={reload} />}

      {loading && <TableSkeleton rows={6} />}

      {!loading && !error && users.length === 0 && (
        <EmptyState
          icon={Users}
          title={role ? `No ${(activeFilter?.label ?? role).toLowerCase()} found` : "No user accounts yet"}
          description={
            role
              ? "No accounts currently have this role. Clear the filter to see everyone."
              : "Registered buyers, operators and admins will appear here once accounts are created."
          }
          action={
            role ? (
              <Button type="button" variant="outline" className="rounded-full" onClick={() => setRole("")}>
                Clear filter
              </Button>
            ) : undefined
          }
        />
      )}

      {!loading && !error && users.length > 0 && (
        <>
          <TableWrap label="All KrishiHaat users" minWidth="min-w-[68rem]">
            <thead>
              <tr>
                <Th>User</Th>
                <Th>Email</Th>
                <Th>Role</Th>
                <Th>District</Th>
                <Th>Joined</Th>
                <Th>Operator verification</Th>
              </tr>
            </thead>
            <tbody className="divide-y divide-brand-line">
              {users.map((account) => (
                <tr key={account.id} data-testid="user-row" className="transition-colors hover:bg-brand-cream/60">
                  <Td>
                    <div className="flex items-center gap-3">
                      <UserAvatar name={account.name} image={account.image} size="md" />
                      <div className="min-w-0">
                        <p className="font-semibold text-brand-forest">{account.name}</p>
                        {account.role === "operator" && (
                          <p className="mt-0.5 text-xs text-brand-muted">{account.farmName || "Farm name not set"}</p>
                        )}
                      </div>
                    </div>
                  </Td>
                  <Td className="max-w-[16rem] truncate text-sm">{account.email}</Td>
                  <Td>
                    <RoleBadge role={account.role} />
                  </Td>
                  <Td className="whitespace-nowrap">{account.district || "—"}</Td>
                  <Td className="text-xs whitespace-nowrap text-brand-muted">{joinedLabel(account.createdAt)}</Td>
                  <Td className="min-w-[15rem]">{renderVerification(account)}</Td>
                </tr>
              ))}
            </tbody>
          </TableWrap>

          <MobileList>
            {users.map((account) => (
              <article
                key={account.id}
                data-testid="user-card"
                className="rounded-[1.5rem] border border-brand-line bg-white p-4 shadow-soft"
              >
                <div className="flex items-start gap-3">
                  <UserAvatar name={account.name} image={account.image} size="lg" />
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-brand-forest">{account.name}</p>
                    <p className="mt-0.5 text-xs break-all text-brand-muted">{account.email}</p>
                    {account.role === "operator" && (
                      <p className="mt-1 text-xs text-brand-muted">{account.farmName || "Farm name not set"}</p>
                    )}
                  </div>
                  <RoleBadge role={account.role} />
                </div>
                <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 border-t border-brand-line pt-3 text-sm">
                  <div>
                    <dt className="text-[0.68rem] font-semibold tracking-wide text-brand-muted uppercase">District</dt>
                    <dd className="mt-0.5 text-brand-forest">{account.district || "—"}</dd>
                  </div>
                  <div>
                    <dt className="text-[0.68rem] font-semibold tracking-wide text-brand-muted uppercase">Joined</dt>
                    <dd className="mt-0.5 text-brand-forest">{joinedLabel(account.createdAt)}</dd>
                  </div>
                  {account.role === "operator" && (
                    <div className="col-span-2">
                      <dt className="text-[0.68rem] font-semibold tracking-wide text-brand-muted uppercase">
                        Operator verification
                      </dt>
                      <dd className="mt-1.5">{renderVerification(account)}</dd>
                    </div>
                  )}
                </dl>
              </article>
            ))}
          </MobileList>
        </>
      )}
    </div>
  );
}
