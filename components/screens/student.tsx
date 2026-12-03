"use client";

import { useState } from "react";
import {
  DEMO_CHILD,
  NOTE_TYPE_LABELS,
  PINNED_ANNOUNCEMENT,
  TIMETABLE,
} from "@/lib/demo-data";
import { DEMO_COACHING_ID } from "@/lib/tenant";
import { useNotes } from "@/lib/notes-store";

export function StudentTimetable() {
  return (
    <div className="space-y-4">
      <div
        className="rounded-card p-3 text-sm font-medium"
        style={{
          backgroundColor: "var(--brand-primary-soft)",
          color: "var(--brand-primary)",
        }}
      >
        📌 {PINNED_ANNOUNCEMENT}
      </div>

      <div className="flex gap-1.5 overflow-x-auto pb-1">
        {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d, i) => (
          <span
            key={d}
            className="pill shrink-0 border"
            style={
              i === 2
                ? {
                    backgroundColor: "var(--brand-primary)",
                    color: "var(--brand-primary-foreground)",
                    borderColor: "var(--brand-primary)",
                  }
                : {}
            }
          >
            {d}
          </span>
        ))}
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {TIMETABLE.map((c) => (
          <div key={c.subject} className="card flex items-center gap-3 p-4">
            <div
              className="h-10 w-1 rounded-full"
              style={{ backgroundColor: "var(--brand-primary)" }}
            />
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <p className="font-semibold">{c.subject}</p>
                {c.live ? (
                  <span
                    className="pill"
                    style={{
                      backgroundColor: "var(--status-danger)",
                      color: "#fff",
                    }}
                  >
                    ABHI
                  </span>
                ) : null}
              </div>
              <p className="text-xs text-muted">
                {c.time} · {c.room}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function StudentNotes() {
  const { notes } = useNotes();
  const [subject, setSubject] = useState("Sab");

  // A student only sees notes for their own coaching + batch.
  const myNotes = notes.filter(
    (n) => n.coachingId === DEMO_COACHING_ID && n.batchId === DEMO_CHILD.batchId
  );
  const subjects = ["Sab", ...Array.from(new Set(myNotes.map((n) => n.subject)))];
  const list =
    subject === "Sab" ? myNotes : myNotes.filter((n) => n.subject === subject);

  return (
    <div className="space-y-4 lg:max-w-4xl">
      <div className="flex gap-2 overflow-x-auto pb-1">
        {subjects.map((s) => (
          <button
            key={s}
            onClick={() => setSubject(s)}
            className="pill shrink-0 border"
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

      <div className="grid gap-3 sm:grid-cols-2">
        {list.map((n) => (
          <div key={n.id} className="card flex items-center gap-3 p-4">
            <div
              className="flex h-10 w-10 items-center justify-center rounded-card text-lg"
              style={{ backgroundColor: "var(--brand-primary-soft)" }}
            >
              📄
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <p className="text-sm font-semibold">{n.title}</p>
                {n.isNew ? (
                  <span
                    className="pill"
                    style={{
                      backgroundColor: "var(--brand-primary)",
                      color: "var(--brand-primary-foreground)",
                    }}
                  >
                    NEW
                  </span>
                ) : null}
              </div>
              <p className="text-xs text-muted">
                {n.subject} · {NOTE_TYPE_LABELS[n.type]} · {n.size} · {n.date}
              </p>
            </div>
            <button
              className="pill border"
              style={{ color: "var(--brand-primary)" }}
            >
              Open
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}