"use client";

import { useEffect, useRef, useState } from "react";
import { BrandLogo } from "@/components/brand-logo";
import { useBranding } from "@/components/branding-provider";
import {
  AppearanceMode,
  BrandingConfig,
  CardStyle,
  COLOR_PRESETS,
} from "@/lib/branding";
import { monogram, normalizeHex } from "@/lib/color";

const MODES: { key: AppearanceMode; label: string }[] = [
  { key: "light", label: "Light" },
  { key: "dark", label: "Dark" },
  { key: "auto", label: "Auto" },
];

const CARD_STYLES: { key: CardStyle; label: string; hint: string }[] = [
  { key: "soft", label: "Modern Soft", hint: "Rounded + soft shadows" },
  { key: "minimal", label: "Crisp Minimal", hint: "Clean borders" },
  { key: "classic", label: "Bold Classic", hint: "High contrast" },
];

export default function BrandingStudioPage() {
  const { branding, setPreview, save, reset } = useBranding();
  const [draft, setDraft] = useState<BrandingConfig>(branding);
  const [hexInput, setHexInput] = useState(branding.primaryColor);
  const [saving, setSaving] = useState(false);
  const hydrated = useRef(false);

  useEffect(() => {
    if (!hydrated.current) {
      setDraft(branding);
      setHexInput(branding.primaryColor);
      hydrated.current = true;
    }
  }, [branding]);

  // Push every draft change into the live preview.
  useEffect(() => {
    setPreview(draft);
  }, [draft, setPreview]);

  // Clear preview when leaving the studio.
  useEffect(() => () => reset(), [reset]);

  const update = (patch: Partial<BrandingConfig>) =>
    setDraft((d) => ({ ...d, ...patch }));

  const onHex = (value: string) => {
    setHexInput(value);
    const norm = normalizeHex(value);
    if (norm) update({ primaryColor: norm });
  };

  const onLogo = (file: File | undefined) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => update({ logoUrl: reader.result as string });
    reader.readAsDataURL(file);
  };

  const onSave = async () => {
    setSaving(true);
    try {
      await save(draft);
    } finally {
      setSaving(false);
    }
  };

  return (
    <main className="min-h-dvh pb-16">
      <header className="sticky top-0 z-10 border-b bg-surface/80 backdrop-blur px-4 py-3">
        <h1 className="text-lg font-bold">Apna App Sajao</h1>
        <p className="text-xs text-muted">Branding & Theme Studio</p>
      </header>

      <div className="mx-auto max-w-md space-y-5 px-4 py-5">
        {/* Identity */}
        <Section title="Coaching Identity">
          <div className="flex items-center gap-4">
            <BrandLogo size={64} className="shadow-card" />
            <div className="flex-1 space-y-2">
              <label className="block text-xs font-medium text-muted">
                Logo (PNG/JPG)
              </label>
              <input
                type="file"
                accept="image/png,image/jpeg"
                onChange={(e) => onLogo(e.target.files?.[0])}
                className="text-xs"
              />
              {draft.logoUrl ? (
                <button
                  className="text-xs text-danger underline"
                  onClick={() => update({ logoUrl: null })}
                >
                  Remove (use initials)
                </button>
              ) : (
                <p className="text-xs text-muted">
                  Using monogram “{monogram(draft.coachingName)}”
                </p>
              )}
            </div>
          </div>

          <Field label="Coaching Name">
            <input
              value={draft.coachingName}
              onChange={(e) => update({ coachingName: e.target.value })}
              placeholder="Sharma Classes"
              className="w-full rounded-card border bg-surface-2 px-3 py-2.5 outline-none"
            />
          </Field>
          <Field label="Tagline / Address">
            <input
              value={draft.tagline}
              onChange={(e) => update({ tagline: e.target.value })}
              placeholder="Offline se Online"
              className="w-full rounded-card border bg-surface-2 px-3 py-2.5 outline-none"
            />
          </Field>
        </Section>

        {/* Color */}
        <Section title="Brand Color">
          <div className="grid grid-cols-8 gap-2">
            {COLOR_PRESETS.map((c) => {
              const active = draft.primaryColor === c.hex;
              return (
                <button
                  key={c.hex}
                  title={c.name}
                  onClick={() => {
                    update({ primaryColor: c.hex });
                    setHexInput(c.hex);
                  }}
                  className="aspect-square rounded-full border-2"
                  style={{
                    backgroundColor: c.hex,
                    borderColor: active ? "var(--brand-primary)" : "transparent",
                    outline: active ? "2px solid var(--brand-primary)" : "none",
                    outlineOffset: 2,
                  }}
                />
              );
            })}
          </div>
          <Field label="Custom Hex">
            <div className="flex items-center gap-2 rounded-card border bg-surface-2 px-3">
              <span
                className="h-6 w-6 rounded-full border"
                style={{ backgroundColor: normalizeHex(hexInput) ?? "transparent" }}
              />
              <input
                value={hexInput}
                onChange={(e) => onHex(e.target.value)}
                placeholder="#4f46e5"
                className="flex-1 bg-transparent py-2.5 font-mono text-sm outline-none"
              />
            </div>
          </Field>
        </Section>

        {/* Theme */}
        <Section title="Theme & UI Style">
          <div>
            <p className="text-xs font-medium text-muted mb-2">Appearance</p>
            <div className="grid grid-cols-3 gap-2">
              {MODES.map((m) => (
                <button
                  key={m.key}
                  onClick={() => update({ mode: m.key })}
                  className="pill justify-center border py-2"
                  style={
                    draft.mode === m.key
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
          <div>
            <p className="text-xs font-medium text-muted mb-2">Card Style</p>
            <div className="space-y-2">
              {CARD_STYLES.map((s) => (
                <button
                  key={s.key}
                  onClick={() => update({ cardStyle: s.key })}
                  className="flex w-full items-center justify-between rounded-card border bg-surface-2 px-3 py-2.5 text-left"
                  style={
                    draft.cardStyle === s.key
                      ? { borderColor: "var(--brand-primary)" }
                      : {}
                  }
                >
                  <span>
                    <span className="block text-sm font-semibold">{s.label}</span>
                    <span className="block text-xs text-muted">{s.hint}</span>
                  </span>
                  <span
                    className="pill"
                    style={
                      draft.cardStyle === s.key
                        ? {
                            backgroundColor: "var(--brand-primary-soft)",
                            color: "var(--brand-primary)",
                          }
                        : {}
                    }
                  >
                    {draft.cardStyle === s.key ? "Selected" : ""}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </Section>

        {/* Live preview */}
        <Section title="Live Preview">
          <MiniPreview config={draft} />
        </Section>

        <button
          className="btn-primary w-full"
          onClick={onSave}
          disabled={saving || !draft.coachingName.trim()}
        >
          {saving ? "Saving…" : "Save & Apply"}
        </button>
      </div>
    </main>
  );
}

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="card p-4">
      <h2 className="mb-3 text-sm font-bold uppercase tracking-wide text-muted">
        {title}
      </h2>
      <div className="space-y-3">{children}</div>
    </section>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="mb-1.5 block text-xs font-medium text-muted">
        {label}
      </label>
      {children}
    </div>
  );
}

function MiniPreview({ config }: { config: BrandingConfig }) {
  const initials = monogram(config.coachingName || "Coaching");
  return (
    <div className="space-y-3 rounded-card border bg-surface-2 p-3">
      <p className="text-xs font-semibold text-muted">Login Screen</p>
      <div className="card flex flex-col items-center gap-2 p-4">
        {config.logoUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={config.logoUrl}
            alt=""
            className="h-12 w-12 rounded-card object-cover"
          />
        ) : (
          <div
            className="flex h-12 w-12 items-center justify-center rounded-card font-bold text-primary-foreground"
            style={{ backgroundColor: "var(--brand-primary)" }}
          >
            {initials}
          </div>
        )}
        <div className="text-center">
          <p className="text-sm font-extrabold leading-tight">
            {config.coachingName || "Your Coaching"}
          </p>
          {config.tagline ? (
            <p className="text-[11px] text-muted">{config.tagline}</p>
          ) : null}
        </div>
        <div className="mt-1 w-full rounded-card bg-primary px-3 py-2 text-center text-xs font-semibold text-primary-foreground">
          Send OTP
        </div>
      </div>

      <p className="text-xs font-semibold text-muted">Timetable</p>
      <div className="card p-3">
        <div className="mb-2 flex items-center gap-1.5">
          {["Mon", "Tue", "Wed"].map((d, i) => (
            <span
              key={d}
              className="pill"
              style={
                i === 1
                  ? {
                      backgroundColor: "var(--brand-primary)",
                      color: "var(--brand-primary-foreground)",
                    }
                  : {}
              }
            >
              {d}
            </span>
          ))}
        </div>
        <div className="flex items-center gap-3 rounded-card bg-surface p-2">
          <span
            className="pill"
            style={{
              backgroundColor: "var(--brand-primary-soft)",
              color: "var(--brand-primary)",
            }}
          >
            ABHI
          </span>
          <div className="text-xs">
            <p className="font-semibold">Maths · Room 2</p>
            <p className="text-muted">4:00 – 5:00 PM</p>
          </div>
        </div>
      </div>

      <p className="text-xs font-semibold text-muted">Fee Receipt</p>
      <div className="card p-3">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-bold">{config.coachingName || "Coaching"}</p>
            <p className="text-[11px] text-muted">Fee Receipt · November</p>
          </div>
          <span
            className="pill"
            style={{
              backgroundColor: "var(--brand-primary)",
              color: "var(--brand-primary-foreground)",
            }}
          >
            ₹2,000
          </span>
        </div>
        <div
          className="mt-2 h-1.5 w-full rounded-full"
          style={{ backgroundColor: "var(--brand-primary-soft)" }}
        >
          <div
            className="h-1.5 rounded-full"
            style={{ width: "70%", backgroundColor: "var(--brand-primary)" }}
          />
        </div>
      </div>
    </div>
  );
}