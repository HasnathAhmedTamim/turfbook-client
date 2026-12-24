import type { ComponentType } from "react";
import {
  AlertCircle,
  BadgeCheck,
  CheckCircle2,
  CircleDashed,
  CreditCard,
  Hourglass,
  XCircle,
} from "lucide-react";
import type { BookingStatus, PaymentStatus } from "@/lib/bookings";

type Tone = "success" | "warning" | "danger" | "info" | "muted";

const tones: Record<Tone, string> = {
  success: "bg-emerald-500/10 text-emerald-400 ring-emerald-500/25",
  warning: "bg-amber-500/10 text-amber-400 ring-amber-500/25",
  danger: "bg-red-500/10 text-red-400 ring-red-500/25",
  info: "bg-sky-500/10 text-sky-400 ring-sky-500/25",
  muted: "bg-secondary text-muted-foreground ring-border",
};

type Meta = { label: string; tone: Tone; icon: ComponentType<{ className?: string }> };

const bookingMeta: Record<BookingStatus, Meta> = {
  PENDING_PAYMENT: { label: "Awaiting payment", tone: "warning", icon: CreditCard },
  PAID: { label: "Paid", tone: "info", icon: CheckCircle2 },
  PENDING_APPROVAL: { label: "Awaiting owner", tone: "warning", icon: Hourglass },
  APPROVED: { label: "Approved", tone: "success", icon: BadgeCheck },
  COMPLETED: { label: "Completed", tone: "success", icon: CheckCircle2 },
  CANCELLED: { label: "Cancelled", tone: "danger", icon: XCircle },
  PAYMENT_FAILED: { label: "Payment failed", tone: "danger", icon: AlertCircle },
};

const paymentMeta: Record<PaymentStatus | "NONE", Meta> = {
  SUCCEEDED: { label: "Paid", tone: "success", icon: CheckCircle2 },
  PENDING: { label: "Pending", tone: "warning", icon: Hourglass },
  FAILED: { label: "Failed", tone: "danger", icon: AlertCircle },
  NONE: { label: "Unpaid", tone: "muted", icon: CircleDashed },
};

function Pill({ meta }: { meta: Meta }) {
  const Icon = meta.icon;
  return (
    <span
      title={meta.label}
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${tones[meta.tone]}`}
    >
      <Icon className="size-3.5" />
      {meta.label}
    </span>
  );
}

export function BookingStatusBadge({ status }: { status: BookingStatus }) {
  return <Pill meta={bookingMeta[status]} />;
}

export function PaymentStatusBadge({ status }: { status: PaymentStatus | null | undefined }) {
  return <Pill meta={paymentMeta[status ?? "NONE"]} />;
}

export function ActiveBadge({ active }: { active: boolean }) {
  return (
    <Pill
      meta={
        active
          ? { label: "Live", tone: "success", icon: CheckCircle2 }
          : { label: "Hidden", tone: "muted", icon: CircleDashed }
      }
    />
  );
}

export function RoleBadge({ role }: { role: "PLAYER" | "OWNER" | "ADMIN" }) {
  const tone: Tone = role === "ADMIN" ? "danger" : role === "OWNER" ? "info" : "muted";
  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${tones[tone]}`}
    >
      {role.charAt(0) + role.slice(1).toLowerCase()}
    </span>
  );
}
