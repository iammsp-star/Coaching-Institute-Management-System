"use client";

import { useMemo, useState } from "react";
import { BrandingStudio } from "@/components/branding-studio";
import { BATCHES, FEES, FEE_AMOUNT, MONTH_NAME, STUDENTS } from "@/lib/demo-data";

export function MalikFees() {
  const [reminded, setReminded] = useState<Set<string>>(new Set());

  const { collected, total, paid, pending } = useMemo(() => {
    const paidList = FEES.filter((f) => f.status === "paid");
    const pendingList = FEES.filter((f) => f.status === "pending");
    return {
      collected: paidList.length * FEE_AMOUNT,
      total: FEES.length * FEE_AMOUNT,
      paid: paidList.length,
      pending: pendingList.length,
    };
  }, []);

  const defaulters = FEES.filter((f) => f.status === "pending");
  const pct = Math.round((collected / total) * 100);

  return (
    <div className="space-y-4">
      <div className="card p-5">
        <p className="text-sm text-muted">
          {MONTH_NAME} · {FEES.length} students
        </p>
        <p className="mt-1 text-2xl font-extrabold">
          ₹{collected.toLocaleString("en-IN")}
          <span className="text-base text-muted"> / ₹{total.toLocaleString("en-IN")}</span>
        </p>
        <div
          className="mt-3 h-2.5 w-full rounded-full"
          style={{ backgroundColor: "var(--brand-primary-soft)" }}
        >
          <div
            className="h-2.5 rounded-full"
            style={{ width: `${pct}%`, backgroundColor: "var(--brand-primary)" }}
          />
        </div>
        <div className="mt-2 flex gap-4 text-xs">
          <span style={{ color: "var(--status-success)" }}>{paid} ne di</span>
          <span style={{ color: "var(--status-danger)" }}>{pending} baaki</span>
        </div>
      </div>

      <div className="flex gap-2">
        <button
          className="btn-primary flex-1"
          onClick={() => setReminded(new Set(defaulters.map((d) => d.studentId)))}
        >
          Sabko reminder bhejo ({pending})
        </button>
      </div>

      <div className="card p-4">
        <h2 className="mb-2 text-sm font-bold">Baaki Fees</h2>
        <div className="space-y-2">
          {defaulters.map((f) => (
            <div
              key={f.studentId}
              className="flex items-center gap-3 rounded-card bg-surface-2 px-3 py-2.5"
            >
              <div className="flex-1">
                <p className="text-sm font-medium">{f.name}</p>
                <p className="text-xs text-muted">
                  ₹{f.amount} · {f.daysLate} din late
                </p>
              </div>
              <button
                className="pill border"
                style={
                  reminded.has(f.studentId)
                    ? {
                        backgroundColor: "var(--brand-primary)",
                        color: "var(--brand-primary-foreground)",
                        borderColor: "var(--brand-primary)",
                      }
                    : { color: "var(--brand-primary)" }
                }
                onClick={() =>
                  setReminded((prev) => new Set(prev).add(f.studentId))
                }
              >
                {reminded.has(f.studentId) ? "Sent ✓" : "Reminder"}
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function MalikAnnouncement() {
  const [text, setText] = useState("");
  const [audience, setAudience] = useState<Set<string>>(new Set(["Students", "Parents"]));
  const [sent, setSent] = useState(false);

  const toggle = (a: string) =>
    setAudience((prev) => {
      const next = new Set(prev);
      next.has(a) ? next.delete(a) : next.add(a);
      return next;
    });

  return (
    <div className="space-y-4">
      <div className="card p-4">
        <textarea
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            setSent(false);
          }}
          placeholder="Kal class 5 baje se hogi (4 ki jagah)."
          rows={3}
          className="w-full resize-none rounded-card border bg-surface-2 p-3 text-sm outline-none"
        />
      </div>

      <div className="card p-4">
        <p className="mb-2 text-xs font-medium text-muted">Audience</p>
        <div className="flex flex-wrap gap-2">
          {["Sab batches", "Students", "Parents", "Teachers"].map((a) => (
            <button
              key={a}
              onClick={() => toggle(a)}
              className="pill border"
              style={
                audience.has(a)
                  ? {
                      backgroundColor: "var(--brand-primary)",
                      color: "var(--brand-primary-foreground)",
                      borderColor: "var(--brand-primary)",
                    }
                  : {}
              }
            >
              {a}
            </button>
          ))}
        </div>
        <p className="mt-3 text-xs text-muted">
          Reach: {STUDENTS.length} log · App notification + WhatsApp
        </p>
      </div>

      <button
        className="btn-primary w-full"
        disabled={!text.trim()}
        onClick={() => setSent(true)}
      >
        {sent ? "✓ Sabko bhej diya" : "Sabko bhejo"}
      </button>
    </div>
  );
}

export function MalikBatches() {
  return (
    <div className="space-y-3">
      {BATCHES.map((b) => {
        const count = STUDENTS.filter((s) => s.batchId === b.id).length;
        return (
          <div key={b.id} className="card flex items-center gap-3 p-4">
            <div
              className="flex h-10 w-10 items-center justify-center rounded-card text-lg"
              style={{ backgroundColor: "var(--brand-primary-soft)" }}
            >
              🏫
            </div>
            <div className="flex-1">
              <p className="text-sm font-semibold">{b.name}</p>
              <p className="text-xs text-muted">
                {b.time} · {b.room} · {count} students
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function MalikBranding() {
  return <BrandingStudio />;
}