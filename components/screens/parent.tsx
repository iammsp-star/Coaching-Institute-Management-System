"use client";

import {
  ATTENDANCE_CALENDAR,
  DEMO_CHILD,
  FEE_AMOUNT,
  FEE_HISTORY,
  MONTH_NAME,
} from "@/lib/demo-data";

export function ParentAttendance() {
  const present = ATTENDANCE_CALENDAR.filter(
    (d) => d.status === "present"
  ).length;
  const total = ATTENDANCE_CALENDAR.filter((d) => d.status !== "holiday").length;

  return (
    <div className="space-y-4">
      <div
        className="card p-4"
        style={{ borderColor: "var(--status-success)" }}
      >
        <p className="text-xs text-muted">Aaj ka status · {DEMO_CHILD.name}</p>
        <p className="mt-1 text-lg font-bold" style={{ color: "var(--status-success)" }}>
          Aaj class aaya ✓
        </p>
        <p className="text-sm text-muted">Entry 4:02 PM · Maths</p>
      </div>

      <div className="card p-4">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-bold">{MONTH_NAME} ki attendance</h2>
          <span
            className="pill"
            style={{
              backgroundColor: "var(--brand-primary-soft)",
              color: "var(--brand-primary)",
            }}
          >
            {present} / {total} din
          </span>
        </div>
        <div className="grid grid-cols-7 gap-1.5">
          {ATTENDANCE_CALENDAR.map((d) => {
            const bg =
              d.status === "present"
                ? "var(--status-success)"
                : d.status === "absent"
                ? "var(--status-danger)"
                : "var(--surface-2)";
            const fg = d.status === "holiday" ? "var(--text-muted)" : "#fff";
            return (
              <div
                key={d.day}
                className="flex aspect-square items-center justify-center rounded-lg text-[11px] font-semibold"
                style={{ backgroundColor: bg, color: fg }}
              >
                {d.day}
              </div>
            );
          })}
        </div>
        <div className="mt-3 flex gap-3 text-[11px] text-muted">
          <span>🟢 Aaya</span>
          <span>🔴 Nahi aaya</span>
          <span>⬜ Chhutti</span>
        </div>
      </div>
    </div>
  );
}

export function ParentFees() {
  return (
    <div className="space-y-4">
      <div className="card p-5">
        <p className="text-sm text-muted">{MONTH_NAME} ki fees</p>
        <p className="mt-1 text-3xl font-extrabold">₹{FEE_AMOUNT}</p>
        <p className="text-sm text-muted">Due 10 {MONTH_NAME}</p>
        <button className="btn-primary mt-4 w-full">
          UPI se pay karo
        </button>
        <p className="mt-2 text-center text-[11px] text-muted">
          Reminder 3 din pehle aa jayega
        </p>
      </div>

      <div className="card p-4">
        <h2 className="mb-3 text-sm font-bold">Pichli Fees</h2>
        <div className="grid gap-2 sm:grid-cols-2">
          {FEE_HISTORY.map((h) => (
            <div
              key={h.month}
              className="flex items-center justify-between rounded-card bg-surface-2 px-3 py-2.5"
            >
              <div>
                <p className="text-sm font-medium">{h.month}</p>
                <p className="text-xs text-muted">
                  ₹{h.amount} · {h.paidOn}
                </p>
              </div>
              <button
                className="pill border"
                style={{ color: "var(--brand-primary)" }}
              >
                Receipt
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}