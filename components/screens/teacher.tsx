"use client";

import { useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { BATCHES, STUDENTS, TEACHER_SUBJECTS, teacherScopedBatches } from "@/lib/demo-data";

function useBatchContext(fallbackBatch: string) {
  const router = useRouter();
  const params = useSearchParams();
  const batchId = params.get("batch") || fallbackBatch;
  const batch = BATCHES.find((b) => b.id === batchId) ?? BATCHES[0];
  const subject =
    params.get("subject") ||
    batch.subjects[0] ||
    TEACHER_SUBJECTS[0] ||
    "Maths";
  const setSubject = (s: string) =>
    router.replace(
      `/app?role=teacher&tab=${params.get("tab") || "attendance"}&batch=${batch.id}&subject=${s}`
    );
  return { batch, subject, setSubject };
}

export function TeacherBatches() {
  const router = useRouter();
  const [filter, setFilter] = useState("Sab");

  // Teachers only ever see batches assigned to them within their coaching.
  const myBatches = teacherScopedBatches("t1");
  const mySubjects = Array.from(new Set(myBatches.flatMap((b) => b.subjects)));
  const subjects = ["Sab", ...mySubjects];
  const list =
    filter === "Sab"
      ? myBatches
      : myBatches.filter((b) => b.subjects.includes(filter));

  const open = (tab: string, batchId: string, subject: string) =>
    router.replace(
      `/app?role=teacher&tab=${tab}&batch=${batchId}&subject=${subject}`
    );

  return (
    <div className="space-y-4">
      <div className="flex gap-2 overflow-x-auto pb-1">
        {subjects.map((s) => (
          <button
            key={s}
            onClick={() => setFilter(s)}
            className="pill shrink-0 border"
            style={
              filter === s
                ? {
                    backgroundColor: "var(--brand-primary)",
                    color: "var(--brand-primary-foreground)",
                    borderColor: "var(--brand-primary)",
                  }
                : {}
            }
          >
            {s}
          </button>
        ))}
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {list.map((b) => (
          <div key={b.id} className="card p-4">
            <p className="text-sm font-semibold">
              {b.name} · {b.time}
            </p>
            <p className="text-xs text-muted">
              {b.subjects.length > 1 ? "Subjects" : "Subject"}:{" "}
              {b.subjects.join(", ")}
            </p>
            <div className="mt-3 flex gap-2">
              <button
                className="pill border flex-1 justify-center py-2"
                style={{ color: "var(--brand-primary)" }}
                onClick={() => open("attendance", b.id, b.subjects[0])}
              >
                Attendance
              </button>
              <button
                className="btn-primary flex-1 px-3 py-2 text-sm"
                onClick={() => open("marks", b.id, b.subjects[0])}
              >
                Marks Entry
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function TeacherAttendance() {
  const { batch, subject, setSubject } = useBatchContext("b1");
  const [absent, setAbsent] = useState<Set<string>>(new Set());
  const [saved, setSaved] = useState(false);

  const roster = useMemo(
    () => STUDENTS.filter((s) => s.batchId === batch.id),
    [batch.id]
  );
  const present = roster.length - absent.size;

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
        <div className="mt-2 flex flex-wrap gap-1.5">
          {batch.subjects.map((s) => (
            <button
              key={s}
              onClick={() => setSubject(s)}
              className="pill border"
              style={
                subject === s
                  ? {
                      backgroundColor: "var(--brand-primary)",
                      color: "var(--brand-primary-foreground)",
                      borderColor: "var(--brand-primary)",
                    }
                  : {}
              }
            >
              {s}
            </button>
          ))}
        </div>
        <div className="mt-3 flex gap-2 text-xs">
          <span
            className="pill"
            style={{
              backgroundColor: "var(--brand-primary-soft)",
              color: "var(--brand-primary)",
            }}
          >
            PRESENT: {present} / {roster.length}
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

      <div className="grid gap-2 sm:grid-cols-2">
        {roster.map((s) => {
          const isAbsent = absent.has(s.id);
          return (
            <div key={s.id} className="card flex items-center gap-3 p-3">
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
        {saved
          ? "✓ Saved · parents ko message chala gaya"
          : "Save · parents ko message"}
      </button>
    </div>
  );
}

export function TeacherMarks() {
  const { batch, subject, setSubject } = useBatchContext("b1");
  const [marks, setMarks] = useState<Record<string, string>>({});
  const [sent, setSent] = useState(false);

  const roster = useMemo(
    () => STUDENTS.filter((s) => s.batchId === batch.id).slice(0, 10),
    [batch.id]
  );

  return (
    <div className="space-y-4">
      <div className="card p-4">
        <p className="font-bold">
          Unit Test 3 · {subject}
        </p>
        <p className="text-xs text-muted">
          {batch.name} · out of 100
        </p>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {batch.subjects.map((s) => (
            <button
              key={s}
              onClick={() => setSubject(s)}
              className="pill border"
              style={
                subject === s
                  ? {
                      backgroundColor: "var(--brand-primary)",
                      color: "var(--brand-primary-foreground)",
                      borderColor: "var(--brand-primary)",
                    }
                  : {}
              }
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-2 sm:grid-cols-2">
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