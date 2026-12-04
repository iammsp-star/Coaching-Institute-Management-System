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
  TeacherNotes,
} from "@/components/screens/teacher";
import {
  OwnerAnnouncement,
  OwnerBranding,
  OwnerFees,
} from "@/components/screens/owner";
import { ResultScreen } from "@/components/screens/result";
import { DEMO_COACHING_ID } from "@/lib/tenant";
import { NotesProvider } from "@/lib/notes-store";
import { defaultCoachingId, isDemoMode } from "@/lib/env";

const ROLES: Role[] = ["student", "parent", "teacher", "owner"];

export function AppClient() {
  const router = useRouter();
  const params = useSearchParams();
  const { branding } = useBranding();
  const [pitch, setPitch] = useState(false);

  const role = (params.get("role") as Role) || "owner";
  const tab = params.get("tab") || DEFAULT_TAB[role] || "fees";
  const safeRole: Role = ROLES.includes(role) ? role : "owner";
  const coaching = params.get("coaching") || defaultCoachingId();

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

  const switchRole = (r: Role) => navigate(r, DEFAULT_TAB[r]);

  const roleSelect = (
    <select
      aria-label="Viewing as"
      value={safeRole}
      onChange={(e) => switchRole(e.target.value as Role)}
      className="w-full rounded-full border bg-surface-2 px-3 py-1.5 text-xs font-medium outline-none lg:w-auto"
    >
      {ROLES.map((r) => (
        <option key={r} value={r}>
          Viewing as: {ROLE_LABELS[r]}
        </option>
      ))}
    </select>
  );

  return (
    <NotesProvider>
    <div className="min-h-dvh lg:flex">
      {/* Desktop sidebar rail */}
      <aside className="no-print sticky top-0 hidden h-dvh w-64 shrink-0 flex-col border-r bg-surface/85 backdrop-blur lg:flex">
        <div className="flex items-center gap-2 px-4 py-4">
          <BrandLogo size={36} />
          <div className="min-w-0">
            <p className="truncate text-sm font-bold leading-tight">
              {branding.coachingName}
            </p>
            <p className="truncate text-[10px] text-muted">
              {ROLE_LABELS[safeRole]}
            </p>
          </div>
        </div>
        <div className="px-4 pb-3">{isDemoMode() ? roleSelect : null}</div>
        <nav className="flex-1 space-y-1 px-2">
          {NAV[safeRole].map((t) => {
            const active = tab === t.key;
            return (
              <button
                key={t.key}
                onClick={() => navigate(safeRole, t.key)}
                className="flex w-full items-center gap-3 rounded-card px-3 py-2.5 text-sm font-medium transition"
                style={
                  active
                    ? {
                        backgroundColor: "var(--brand-primary)",
                        color: "var(--brand-primary-foreground)",
                      }
                    : { color: "var(--text-muted)" }
                }
              >
                <span className="text-lg leading-none">{t.icon}</span>
                {t.label}
              </button>
            );
          })}
        </nav>
        {isDemoMode() ? (
          <div className="p-3">
            <button
              onClick={() => setPitch((p) => !p)}
              className="pill w-full justify-center border py-2"
              style={
                pitch
                  ? {
                      backgroundColor: "var(--brand-primary)",
                      color: "var(--brand-primary-foreground)",
                      borderColor: "var(--brand-primary)",
                    }
                  : {}
              }
            >
              🎯 Pitch Guide {pitch ? "ON" : "OFF"}
            </button>
          </div>
        ) : null}
      </aside>

      <div className="min-w-0 flex-1">
        {/* Mobile top header */}
        <header className="no-print sticky top-0 z-20 border-b bg-surface/85 backdrop-blur lg:hidden">
          <div className="mx-auto flex max-w-2xl items-center gap-2 px-4 py-2.5">
            <BrandLogo size={32} />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-bold leading-tight">
                {branding.coachingName}
              </p>
              <p className="truncate text-[10px] text-muted">
                {ROLE_LABELS[safeRole]}
              </p>
            </div>
            {isDemoMode() ? <div className="w-36">{roleSelect}</div> : null}
            {isDemoMode() ? (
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
            ) : null}
          </div>
        </header>

        <main className="mx-auto w-full max-w-md px-4 py-4 lg:max-w-5xl lg:py-6">
          <Screen role={safeRole} tab={tab} />
        </main>

        {/* Pitch Guide card — fits viewport, internal scroll */}
        {pitch && pitchCopy && isDemoMode() ? (
          <div className="no-print fixed inset-x-0 bottom-20 z-30 px-4 lg:bottom-6 lg:left-64 lg:right-6">
            <div
              className="card mx-auto max-h-[70vh] max-w-md overflow-y-auto border-2 p-4 lg:max-w-2xl"
              style={{ borderColor: "var(--brand-primary)" }}
            >
              <div className="flex items-start justify-between gap-2">
                <p className="text-sm font-bold">🎯 {pitchCopy.title}</p>
                <button
                  onClick={() => setPitch(false)}
                  className="text-lg leading-none text-muted"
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
                <button
                  className="btn-primary px-4 py-2 text-sm"
                  onClick={nextFeature}
                >
                  Next Feature →
                </button>
              </div>
            </div>
          </div>
        ) : null}

        {/* Mobile bottom nav */}
        <nav className="no-print fixed inset-x-0 bottom-0 z-20 border-t bg-surface/95 backdrop-blur lg:hidden">
          <div className="mx-auto flex max-w-2xl">
            {NAV[safeRole].map((t) => {
              const active = tab === t.key;
              return (
                <button
                  key={t.key}
                  onClick={() => navigate(safeRole, t.key)}
                  className="flex flex-1 flex-col items-center gap-0.5 py-2 text-[10px] font-medium"
                  style={{
                    color: active
                      ? "var(--brand-primary)"
                      : "var(--text-muted)",
                  }}
                >
                  <span className="text-lg leading-none">{t.icon}</span>
                  {t.label}
                </button>
              );
            })}
          </div>
        </nav>
      </div>
    </div>
    </NotesProvider>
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
      if (tab === "notes") return <TeacherNotes />;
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
    <div className="space-y-4 lg:max-w-xl">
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
      <a href="/login" className="btn-primary w-full">
        Logout
      </a>
    </div>
  );
}