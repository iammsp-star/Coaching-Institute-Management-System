"use client";

import { useMemo, useState } from "react";
import { BATCHES, STUDENTS } from "@/lib/demo-data";

const BATCH_A = STUDENTS.filter((s) => s.batchId === "b1");

export function TeacherAttendance() {
  const [absent, setAbsent] = useState<Set<string>>(new Set());
  const [saved, setSaved] = useState(false);
  const batch = BATCHES[0];

  const present = BATCH_A.length - absent.size;

  const toggle = (id: string) => {
    setSaved(false);
    setAbsent((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  return (
    <div className="space-y-4">
      <div className="card p-4">
        <p className="font-bold">{batch.name}</p>
        <p className="text-xs text-muted">
          {batch.time} · {batch.room}
        </p>
        <div className="mt-3 flex gap-2 text-xs">
          <span
            className="pill"
            style={{
              backgroundColor: "var(--brand-primary-soft)",
              color: "var(--brand-primary)",
            }}
          >
            PRESENT: {present} / {BATCH_A.length}
          </span>
          <span
            className="pill"
            style={{
              backgroundColor: "var(--status-danger)",
              color: "#fff",
            }}
          >
            ABSENT: {absent.size}
          </span>
        </div>
      </div>

      <div className="space-y-2">
        {BATCH_A.map((s) => {
          const isAbsent = absent.has(s.id);
          return (
            <div
              key={s.id}
              className="card flex items-center gap-3 p-3"
            >
              <div
                className="flex h-9 w-9 items-center justify-center rounded-full text-xs font-bold text-primary-foreground"
                style={{ backgroundColor: "var(--brand-primary)" }}
              >
                {s.name
                  .split(" ")
                  .map((p) => p[0])
                  .join("")}
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium">{s.name}</p>
                <p className="text-[11px] text-muted">Roll {s.roll}</p>
              </div>
              <div className="flex gap-1.5">
                <button
                  onClick={() => toggle(s.id)}
                  className="pill border"
                  style={
                    !isAbsent
                      ? {
                          backgroundColor: "var(--status-success)",
                          color: "#fff",
                          borderColor: "var(--status-success)",
                        }
                      : {}
                  }
                >
                  P
                </button>
                <button
                  onClick={() => toggle(s.id)}
                  className="pill border"
                  style={
                    isAbsent
                      ? {
                          backgroundColor: "var(--status-danger)",
                          color: "#fff",
                          borderColor: "var(--status-danger)",
                        }
                      : {}
                  }
                >
                  A
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <button
        className="btn-primary w-full"
        onClick={() => setSaved(true)}
      >
        {saved ? "✓ Saved · parents ko message chala gaya" : "Save · parents ko message"}
      </button>
    </div>
  );
}

export function TeacherMarks() {
  const [marks, setMarks] = useState<Record<string, string>>({});
  const [sent, setSent] = useState(false);
  const roster = useMemo(() => BATCH_A.slice(0, 10), []);

  return (
    <div className="space-y-4">
      <div className="card p-4">
        <p className="font-bold">Unit Test 3 · Maths</p>
        <p className="text-xs text-muted">out of 100</p>
      </div>

      <div className="space-y-2">
        {roster.map((s) => (
          <div key={s.id} className="card flex items-center gap-3 p-3">
            <div className="flex-1">
              <p className="text-sm font-medium">{s.name}</p>
              <p className="text-[11px] text-muted">Roll {s.roll}</p>
            </div>
            <input
              inputMode="numeric"
              placeholder="—"
              value={marks[s.id] ?? ""}
              onChange={(e) => {
                setSent(false);
                setMarks((m) => ({
                  ...m,
                  [s.id]: e.target.value.replace(/\D/g, "").slice(0, 3),
                }));
              }}
              className="w-16 rounded-card border bg-surface-2 px-2 py-2 text-center outline-none"
            />
          </div>
        ))}
      </div>

      <button className="btn-primary w-full" onClick={() => setSent(true)}>
        {sent ? "✓ Result bhejo · dono ko chala gaya" : "Result bhejo"}
      </button>
    </div>
  );
}