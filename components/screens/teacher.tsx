"use client";

import { useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  BATCHES,
  NOTE_TYPE_LABELS,
  NoteType,
  STUDENTS,
  TEACHER_SUBJECTS,
  teacherScopedBatches,
} from "@/lib/demo-data";
import { DEMO_COACHING_ID } from "@/lib/tenant";
import { useNotes } from "@/lib/notes-store";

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
              <button
                className="pill border flex-1 justify-center py-2"
                style={{ color: "var(--brand-primary)" }}
                onClick={() => open("notes", b.id, b.subjects[0])}
              >
                + Add Notes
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

export function TeacherNotes() {
  const router = useRouter();
  const params = useSearchParams();
  const { notes, addNote, deleteNote } = useNotes();

  const myBatches = teacherScopedBatches("t1");
  const [batchId, setBatchId] = useState(
    params.get("batch") || myBatches[0]?.id || "b1"
  );
  const batch = myBatches.find((b) => b.id === batchId) ?? myBatches[0];
  const [subject, setSubject] = useState(
    params.get("subject") || batch?.subjects[0] || "Maths"
  );
  const [title, setTitle] = useState("");
  const [type, setType] = useState<NoteType>("pdf");
  const [fileSize, setFileSize] = useState("");
  const [link, setLink] = useState("");
  const [done, setDone] = useState(false);

  const myNotes = notes.filter(
    (n) => n.uploadedBy === "t1" && n.coachingId === DEMO_COACHING_ID
  );

  const pickBatch = (id: string) => {
    setBatchId(id);
    const b = myBatches.find((x) => x.id === id);
    setSubject(b?.subjects[0] || "Maths");
    setDone(false);
  };

  const onFile = (file: File | undefined) => {
    if (!file) return;
    setFileSize(
      file.size > 1024 * 1024
        ? `${(file.size / (1024 * 1024)).toFixed(1)} MB`
        : `${Math.max(1, Math.round(file.size / 1024))} KB`
    );
    if (!title) setTitle(file.name.replace(/\.[^.]+$/, ""));
    setDone(false);
  };

  const canUpload = title.trim().length > 0 && (type === "link" ? !!link.trim() : true);

  const upload = () => {
    if (!canUpload || !batch) return;
    addNote({
      coachingId: DEMO_COACHING_ID,
      batchId: batch.id,
      subject,
      title: title.trim(),
      type,
      size: type === "link" ? "Link" : fileSize || "—",
      uploadedBy: "t1",
      url: type === "link" ? link.trim() : undefined,
    });
    setTitle("");
    setFileSize("");
    setLink("");
    setDone(true);
  };

  const openStudent = () =>
    router.push(`/app?role=student&tab=notes&coaching=${DEMO_COACHING_ID}`);

  return (
    <div className="space-y-4 lg:grid lg:grid-cols-2 lg:items-start lg:gap-4 lg:space-y-0">
      <div className="card space-y-3 p-4">
        <div>
          <label className="mb-1.5 block text-xs font-medium text-muted">
            Select Batch
          </label>
          <select
            value={batch?.id ?? ""}
            onChange={(e) => pickBatch(e.target.value)}
            className="w-full rounded-card border bg-surface-2 px-3 py-2.5 outline-none"
          >
            {myBatches.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name} · {b.time}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-muted">
            Subject
          </label>
          <div className="flex flex-wrap gap-1.5">
            {batch?.subjects.map((s) => (
              <button
                key={s}
                onClick={() => {
                  setSubject(s);
                  setDone(false);
                }}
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

        <div>
          <label className="mb-1.5 block text-xs font-medium text-muted">
            Chapter / Note Title
          </label>
          <input
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              setDone(false);
            }}
            placeholder="Ch 5 · Quadratic Equations - DPP 1"
            className="w-full rounded-card border bg-surface-2 px-3 py-2.5 outline-none"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-muted">
            Resource Type
          </label>
          <div className="flex flex-wrap gap-1.5">
            {(Object.keys(NOTE_TYPE_LABELS) as NoteType[]).map((t) => (
              <button
                key={t}
                onClick={() => {
                  setType(t);
                  setDone(false);
                }}
                className="pill border"
                style={
                  type === t
                    ? {
                        backgroundColor: "var(--brand-primary)",
                        color: "var(--brand-primary-foreground)",
                        borderColor: "var(--brand-primary)",
                      }
                    : {}
                }
              >
                {NOTE_TYPE_LABELS[t]}
              </button>
            ))}
          </div>
        </div>

        {type === "link" ? (
          <div>
            <label className="mb-1.5 block text-xs font-medium text-muted">
              Video / Drive Link
            </label>
            <input
              value={link}
              onChange={(e) => {
                setLink(e.target.value);
                setDone(false);
              }}
              placeholder="https://…"
              className="w-full rounded-card border bg-surface-2 px-3 py-2.5 outline-none"
            />
          </div>
        ) : (
          <div>
            <label className="mb-1.5 block text-xs font-medium text-muted">
              File (PDF / Image)
            </label>
            <input
              type="file"
              accept="application/pdf,image/*"
              onChange={(e) => onFile(e.target.files?.[0])}
              className="text-xs"
            />
            {fileSize ? (
              <p className="mt-1 text-[11px] text-muted">Selected: {fileSize}</p>
            ) : null}
          </div>
        )}

        <button
          className="btn-primary w-full"
          disabled={!canUpload}
          onClick={upload}
        >
          Upload &amp; Share with Students
        </button>
        {done ? (
          <p className="text-center text-xs" style={{ color: "var(--status-success)" }}>
            ✓ Uploaded · Student Notes tab mein NEW badge ke saath dikh raha hai
          </p>
        ) : null}
        {done ? (
          <button className="pill w-full justify-center border py-2" onClick={openStudent}>
            Student Notes view kholo →
          </button>
        ) : null}
      </div>

      <div className="card p-4">
        <h2 className="mb-2 text-sm font-bold">Uploaded Notes</h2>
        {myNotes.length === 0 ? (
          <p className="text-xs text-muted">Abhi tak koi notes upload nahi kiye.</p>
        ) : (
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-1">
            {myNotes.map((n) => (
              <div
                key={n.id}
                className="flex items-center gap-3 rounded-card bg-surface-2 px-3 py-2.5"
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{n.title}</p>
                  <p className="text-[11px] text-muted">
                    {n.subject} · {n.size} · {n.date}
                  </p>
                </div>
                <button
                  className="pill border"
                  style={{ color: "var(--status-danger)" }}
                  onClick={() => deleteNote(n.id)}
                >
                  Delete
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}