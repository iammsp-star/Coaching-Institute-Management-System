"use client";

import { useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { BrandLogo } from "@/components/brand-logo";
import { useBranding } from "@/components/branding-provider";
import {
  DEFAULT_TAB,
  NAV,
  PITCH_COPY,
  PITCH_ORDER,
  Role,
  ROLE_LABELS,
} from "@/lib/demo-data";
import { StudentNotes, StudentTimetable } from "@/components/screens/student";
import { ParentAttendance, ParentFees } from "@/components/screens/parent";
import {
  TeacherAttendance,
  TeacherBatches,
  TeacherMarks,
} from "@/components/screens/teacher";
import {
  OwnerAnnouncement,
  OwnerBranding,
  OwnerFees,
} from "@/components/screens/owner";
import { ResultScreen } from "@/components/screens/result";
import { DEMO_COACHING_ID } from "@/lib/tenant";

const ROLES: Role[] = ["student", "parent", "teacher", "owner"];

export function AppClient() {
  const router = useRouter();
  const params = useSearchParams();
  const { branding } = useBranding();
  const [pitch, setPitch] = useState(false);

  const role = (params.get("role") as Role) || "owner";
  const tab = params.get("tab") || DEFAULT_TAB[role] || "fees";
  const safeRole: Role = ROLES.includes(role) ? role : "owner";
  const coaching = params.get("coaching") || DEMO_COACHING_ID;

  const navigate = (r: Role, t: string) =>
    router.replace(`/app?role=${r}&tab=${t}&coaching=${coaching}`);

  const pitchKey = `${safeRole}:${tab}`;
  const pitchCopy = PITCH_COPY[pitchKey];
  const pitchIndex = PITCH_ORDER.findIndex(
    (s) => s.role === safeRole && s.tab === tab
  );

  const nextFeature = () => {
    const next = PITCH_ORDER[(pitchIndex + 1) % PITCH_ORDER.length];
    navigate(next.role, next.tab);
  };

  return (
    <div className="min-h-dvh pb-24">
      <header className="sticky top-0 z-20 border-b bg-surface/85 backdrop-blur">
        <div className="mx-auto flex max-w-md items-center gap-2 px-4 py-2.5">
          <BrandLogo size={32} />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-bold leading-tight">
              {branding.coachingName}
            </p>
            <p className="truncate text-[10px] text-muted">
              {ROLE_LABELS[safeRole]}
            </p>
          </div>
          <select
            aria-label="Viewing as"
            value={safeRole}
            onChange={(e) => {
              const r = e.target.value as Role;
              navigate(r, DEFAULT_TAB[r]);
            }}
            className="rounded-full border bg-surface-2 px-2 py-1 text-xs font-medium outline-none"
          >
            {ROLES.map((r) => (
              <option key={r} value={r}>
                Viewing as: {ROLE_LABELS[r]}
              </option>
            ))}
          </select>
          <button
            onClick={() => setPitch((p) => !p)}
            className="pill border"
            style={
              pitch
                ? {
                    backgroundColor: "var(--brand-primary)",
                    color: "var(--brand-primary-foreground)",
                    borderColor: "var(--brand-primary)",
                  }
                : {}
            }
            title="Pitch Guide"
          >
            🎯
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-md px-4 py-4">
        <Screen role={safeRole} tab={tab} />
      </main>

      {pitch && pitchCopy ? (
        <div className="fixed inset-x-0 bottom-20 z-30 px-4">
          <div className="mx-auto max-w-md card border-2 p-4" style={{ borderColor: "var(--brand-primary)" }}>
            <div className="flex items-start justify-between gap-2">
              <p className="text-sm font-bold">🎯 {pitchCopy.title}</p>
              <button
                onClick={() => setPitch(false)}
                className="text-muted text-lg leading-none"
                aria-label="Close pitch guide"
              >
                ×
              </button>
            </div>
            <p className="mt-1 text-sm text-muted">{pitchCopy.body}</p>
            <div className="mt-3 flex items-center justify-between">
              <span className="text-[11px] text-muted">
                {pitchIndex + 1} / {PITCH_ORDER.length}
              </span>
              <button className="btn-primary px-4 py-2 text-sm" onClick={nextFeature}>
                Next Feature →
              </button>
            </div>
          </div>
        </div>
      ) : null}

      <nav className="fixed inset-x-0 bottom-0 z-20 border-t bg-surface/95 backdrop-blur">
        <div className="mx-auto flex max-w-md">
          {NAV[safeRole].map((t) => {
            const active = tab === t.key;
            return (
              <button
                key={t.key}
                onClick={() => navigate(safeRole, t.key)}
                className="flex flex-1 flex-col items-center gap-0.5 py-2 text-[10px] font-medium"
                style={{ color: active ? "var(--brand-primary)" : "var(--text-muted)" }}
              >
                <span className="text-lg leading-none">{t.icon}</span>
                {t.label}
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}

function Screen({ role, tab }: { role: Role; tab: string }) {
  if (tab === "profile") return <ProfileScreen />;
  if (tab === "result") return <ResultScreen />;

  switch (role) {
    case "student":
      if (tab === "notes") return <StudentNotes />;
      return <StudentTimetable />;
    case "parent":
      if (tab === "fees") return <ParentFees />;
      return <ParentAttendance />;
    case "teacher":
      if (tab === "batches") return <TeacherBatches />;
      if (tab === "marks") return <TeacherMarks />;
      return <TeacherAttendance />;
    case "owner":
      if (tab === "branding") return <OwnerBranding />;
      if (tab === "announcement") return <OwnerAnnouncement />;
      return <OwnerFees />;
    default:
      return <OwnerFees />;
  }
}

function ProfileScreen() {
  const { branding, save } = useBranding();
  const modes: { key: "light" | "dark" | "auto"; label: string }[] = useMemo(
    () => [
      { key: "light", label: "Light" },
      { key: "dark", label: "Dark" },
      { key: "auto", label: "Auto" },
    ],
    []
  );
  return (
    <div className="space-y-4">
      <div className="card flex items-center gap-3 p-4">
        <BrandLogo size={48} />
        <div>
          <p className="font-bold">{branding.coachingName}</p>
          <p className="text-xs text-muted">{branding.tagline}</p>
        </div>
      </div>
      <div className="card p-4">
        <p className="mb-2 text-xs font-medium text-muted">Appearance</p>
        <div className="grid grid-cols-3 gap-2">
          {modes.map((m) => (
            <button
              key={m.key}
              onClick={() => save({ ...branding, mode: m.key })}
              className="pill justify-center border py-2"
              style={
                branding.mode === m.key
                  ? {
                      backgroundColor: "var(--brand-primary)",
                      color: "var(--brand-primary-foreground)",
                      borderColor: "var(--brand-primary)",
                    }
                  : {}
              }
            >
              {m.label}
            </button>
          ))}
        </div>
      </div>
      <a
        href="/login"
        className="btn-primary w-full"
      >
        Logout
      </a>
    </div>
  );
}