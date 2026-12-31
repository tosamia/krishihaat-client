"use client";

import { useCallback } from "react";
import { ChartColumnIncreasing, Layers, Sprout, Users, Wallet } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { StatCard } from "@/components/dashboard/stat-card";
import { EmptyState, ErrorState, StatCardsSkeleton } from "@/components/dashboard/states";
import { useAuth } from "@/components/providers/auth-provider";
import { Skeleton } from "@/components/ui/skeleton";
import { useResource } from "@/hooks/use-resource";
import { getAdminStats } from "@/lib/api/dashboard";
import { formatBdt } from "@/lib/format";

function compactNumber(value: number): string {
  if (!Number.isFinite(value)) return "0";
  if (Math.abs(value) < 1000) return String(Math.round(value));
  return new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 }).format(value);
}

export default function AdminDashboardPage() {
  const { token } = useAuth();

  const loadStats = useCallback(
    (signal: AbortSignal) => getAdminStats(token ?? "", signal),
    [token],
  );
  const { data, error, loading, reload } = useResource(token ? "admin-overview-stats" : null, loadStats);

  if (!token) return null;

  const revenueByCategory = data?.chartData.revenueByCategory ?? [];
  const ordersByMonth = data?.chartData.ordersByMonth ?? [];

  return (
    <div className="space-y-6">
      <div>
        <span className="eyebrow">Platform overview</span>
        <h1 className="mt-1.5 font-display text-3xl font-semibold text-brand-forest sm:text-4xl">
          Admin analytics
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-brand-muted">
          Live platform totals and charts computed with MongoDB aggregation pipelines. Revenue always
          comes from <strong className="font-semibold text-brand-forest">VALID</strong> payment records
          only. Transactions marked DEMO are simulated and included in these totals.
        </p>
      </div>

      {error && !data && <ErrorState message={error} onRetry={reload} />}

      {loading && (
        <>
          <StatCardsSkeleton />
          <div className="grid gap-4 xl:grid-cols-2">
            <div className="rounded-[1.75rem] border border-brand-line bg-white p-5 shadow-soft sm:p-6">
              <Skeleton className="h-3 w-28 rounded-full" />
              <Skeleton className="mt-2 h-7 w-56 rounded-xl" />
              <Skeleton className="mt-5 h-72 w-full rounded-2xl" />
            </div>
            <div className="rounded-[1.75rem] border border-brand-line bg-white p-5 shadow-soft sm:p-6">
              <Skeleton className="h-3 w-28 rounded-full" />
              <Skeleton className="mt-2 h-7 w-48 rounded-xl" />
              <Skeleton className="mt-5 h-72 w-full rounded-2xl" />
            </div>
          </div>
        </>
      )}

      {data && (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4" data-testid="admin-stats">
            <StatCard
              label="Total Users"
              value={data.totalUsers.toLocaleString("en-US")}
              hint={`${data.totalBuyers} buyers · ${data.totalAdmins} admins`}
              icon={Users}
            />
            <StatCard
              label="Total Operators"
              value={data.totalOperators.toLocaleString("en-US")}
              hint={`${data.pendingOperators} waiting for verification`}
              icon={Sprout}
            />
            <StatCard
              label="Total Batches"
              value={data.totalBatches.toLocaleString("en-US")}
              hint={`${data.openBatches} open · ${data.soldOutBatches} sold out`}
              icon={Layers}
            />
            <StatCard
              label="Total Revenue (BDT)"
              value={formatBdt(data.totalRevenue)}
              hint={`${data.validPayments} valid ${data.validPayments === 1 ? "payment" : "payments"}`}
              icon={Wallet}
            />
          </div>

          <div className="grid gap-4 xl:grid-cols-2">
            <section
              data-testid="admin-revenue-chart"
              className="min-w-0 rounded-[1.75rem] border border-brand-line bg-white p-5 shadow-soft sm:p-6"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="eyebrow">Aggregation</span>
                  <h2 className="mt-1 font-display text-xl font-semibold text-brand-forest sm:text-2xl">
                    Revenue by crop category
                  </h2>
                  <p className="mt-1 text-xs text-brand-muted">
                    Valid payments grouped by the crop category of each batch.
                  </p>
                </div>
                <span className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-brand-leaf-soft text-brand-forest">
                  <ChartColumnIncreasing className="size-5" aria-hidden />
                </span>
              </div>

              <div className="mt-5 h-72 w-full">
                {revenueByCategory.length === 0 ? (
                  <EmptyState
                    icon={Wallet}
                    title="No valid revenue yet"
                    description="This chart fills in as soon as SSLCommerz payments are validated."
                    className="h-full px-4 py-6"
                  />
                ) : (
                  <div
                    className="h-full w-full"
                    role="img"
                    aria-label={`Bar chart of valid revenue by crop category: ${revenueByCategory
                      .map((row) => `${row.category} ${formatBdt(row.revenue)}`)
                      .join(", ")}`}
                  >
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={revenueByCategory}
                        layout="vertical"
                        margin={{ top: 4, right: 20, bottom: 4, left: 8 }}
                      >
                        <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="var(--brand-line)" />
                        <XAxis
                          type="number"
                          tick={{ fontSize: 11, fill: "var(--brand-muted)" }}
                          tickLine={false}
                          axisLine={false}
                          tickFormatter={(value) => compactNumber(Number(value))}
                        />
                        <YAxis
                          type="category"
                          dataKey="category"
                          width={92}
                          tick={{ fontSize: 11, fill: "var(--heading, var(--brand-forest))" }}
                          tickLine={false}
                          axisLine={false}
                        />
                        <Tooltip
                          cursor={{ fill: "rgba(101, 148, 71, 0.08)" }}
                          contentStyle={{
                            borderRadius: 14,
                            borderColor: "var(--brand-line)",
                            backgroundColor: "var(--card)",
                            fontSize: 12,
                            color: "var(--heading, var(--brand-forest))",
                          }}
                          formatter={(value) => [formatBdt(Number(value)), "Valid revenue"]}
                        />
                        <Bar
                          dataKey="revenue"
                          name="Valid revenue"
                          fill="#659447"
                          radius={[0, 8, 8, 0]}
                          barSize={22}
                          isAnimationActive={false}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </div>
            </section>

            <section
              data-testid="admin-orders-chart"
              className="min-w-0 rounded-[1.75rem] border border-brand-line bg-white p-5 shadow-soft sm:p-6"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="eyebrow">Aggregation</span>
                  <h2 className="mt-1 font-display text-xl font-semibold text-brand-forest sm:text-2xl">
                    Orders per month
                  </h2>
                  <p className="mt-1 text-xs text-brand-muted">
                    Every pre-order grouped by creation month, newest months on the right.
                  </p>
                </div>
                <span className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-brand-gold-soft text-brand-forest">
                  <ChartColumnIncreasing className="size-5" aria-hidden />
                </span>
              </div>

              <div className="mt-5 h-72 w-full">
                {ordersByMonth.length === 0 ? (
                  <EmptyState
                    icon={Layers}
                    title="No orders recorded yet"
                    description="Monthly order activity will appear here after buyers place pre-orders."
                    className="h-full px-4 py-6"
                  />
                ) : (
                  <div
                    className="h-full w-full"
                    role="img"
                    aria-label={`Bar chart of orders per month: ${ordersByMonth
                      .map((row) => `${row.month} ${row.orders} orders`)
                      .join(", ")}`}
                  >
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={ordersByMonth} margin={{ top: 8, right: 12, bottom: 4, left: -16 }}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--brand-line)" />
                        <XAxis
                          dataKey="month"
                          tick={{ fontSize: 11, fill: "var(--brand-muted)" }}
                          tickLine={false}
                          axisLine={false}
                        />
                        <YAxis
                          allowDecimals={false}
                          tick={{ fontSize: 11, fill: "var(--brand-muted)" }}
                          tickLine={false}
                          axisLine={false}
                        />
                        <Tooltip
                          cursor={{ fill: "rgba(22, 61, 40, 0.06)" }}
                          contentStyle={{
                            borderRadius: 14,
                            borderColor: "var(--brand-line)",
                            backgroundColor: "var(--card)",
                            fontSize: 12,
                            color: "var(--heading, var(--brand-forest))",
                          }}
                          formatter={(value, name) => [
                            Number(value).toLocaleString("en-US"),
                            name === "orders" ? "Orders" : String(name),
                          ]}
                        />
                        <Bar
                          dataKey="orders"
                          name="Orders"
                          fill="var(--heading, var(--brand-forest))"
                          radius={[8, 8, 0, 0]}
                          barSize={30}
                          isAnimationActive={false}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </div>
            </section>
          </div>
        </>
      )}
    </div>
  );
}
