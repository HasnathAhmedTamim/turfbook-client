"use client";

import { useEffect, useMemo, useState } from "react";
import { CircleDollarSign, CreditCard, Receipt, XCircle } from "lucide-react";
import { Table, TableSkeleton, Td, Th, THead, Tr } from "@/components/ui/data-table";
import { EmptyState, ErrorNote, PageHeader, StatCard } from "@/components/ui/page-kit";
import { Pagination } from "@/components/ui/pagination";
import { PaymentStatusBadge } from "@/components/ui/status-badge";
import { formatHour } from "@/lib/bookings";
import { AdminPayment, getAdminPayments } from "@/lib/dashboards";

const PAGE_SIZE = 8;

export function AdminPayments() {
  const [payments, setPayments] = useState<AdminPayment[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);

  useEffect(() => {
    getAdminPayments()
      .then(setPayments)
      .catch((err) => setError(err instanceof Error ? err.message : "Could not load payments"))
      .finally(() => setLoading(false));
  }, []);

  const summary = useMemo(() => {
    const succeeded = payments.filter((p) => p.status === "SUCCEEDED");
    return {
      revenue: succeeded.reduce((sum, p) => sum + Number(p.amount), 0),
      succeeded: succeeded.length,
      failed: payments.filter((p) => p.status === "FAILED").length,
    };
  }, [payments]);

  const totalPages = Math.max(1, Math.ceil(payments.length / PAGE_SIZE));
  const paged = payments.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <>
      <PageHeader title="Payments" description="Every Stripe payment, verified on the server." />
      <ErrorNote message={error} />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard index={0} label="Revenue" value={`৳${summary.revenue}`} icon={CircleDollarSign} />
        <StatCard index={1} label="Successful" value={summary.succeeded} icon={CreditCard} />
        <StatCard index={2} label="Failed" value={summary.failed} icon={XCircle} />
        <StatCard index={3} label="All payments" value={payments.length} icon={Receipt} />
      </div>

      {loading ? (
        <TableSkeleton />
      ) : payments.length === 0 ? (
        <EmptyState icon={Receipt} title="No payments yet" description="Payments appear here after players check out." />
      ) : (
        <>
          <Table minWidth={900}>
            <THead>
              <Th>Turf</Th>
              <Th hide="md">Player</Th>
              <Th hide="xl">Booking</Th>
              <Th hide="xl">Paid on</Th>
              <Th hide="md">Amount</Th>
              <Th>Status</Th>
            </THead>
            <tbody>
              {paged.map((payment) => (
                <Tr key={payment.id}>
                  <Td>
                    <p className="font-medium">{payment.booking.turf.name}</p>
                    <p className="text-xs text-muted-foreground">{payment.booking.turf.location}</p>
                    <p className="mt-1 text-xs text-muted-foreground md:hidden">
                      {payment.booking.player.name}
                      <span className="font-semibold text-foreground"> · ৳{payment.amount}</span>
                    </p>
                  </Td>
                  <Td hide="md">
                    <p>{payment.booking.player.name}</p>
                    <p className="text-xs text-muted-foreground">{payment.booking.player.email}</p>
                  </Td>
                  <Td hide="xl">
                    <p className="whitespace-nowrap">{payment.booking.date}</p>
                    <p className="whitespace-nowrap text-xs text-muted-foreground">
                      {formatHour(payment.booking.startHour)} – {formatHour(payment.booking.endHour)}
                    </p>
                  </Td>
                  <Td hide="xl" className="whitespace-nowrap text-muted-foreground">
                    {new Date(payment.createdAt).toLocaleDateString("en-GB", {
                      day: "2-digit",
                      month: "short",
                      year: "numeric",
                    })}
                  </Td>
                  <Td hide="md" className="font-semibold tabular-nums">৳{payment.amount}</Td>
                  <Td>
                    <PaymentStatusBadge status={payment.status} />
                  </Td>
                </Tr>
              ))}
            </tbody>
          </Table>
          <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
        </>
      )}
    </>
  );
}
