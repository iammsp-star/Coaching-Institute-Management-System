"use client";

import { TEST } from "@/lib/demo-data";

export function ResultScreen() {
  return (
    <div className="space-y-4 lg:max-w-2xl">
      <div className="card p-5 text-center">
        <p className="text-sm text-muted">{TEST.name}</p>
        <p className="mt-1 text-4xl font-extrabold">
          {TEST.obtained}
          <span className="text-xl text-muted"> / {TEST.max}</span>
        </p>
        <div className="mt-3 flex justify-center gap-2 text-xs">
          <span
            className="pill"
            style={{
              backgroundColor: "var(--brand-primary-soft)",
              color: "var(--brand-primary)",
            }}
          >
            Rank {TEST.rank} / {TEST.batchSize}
          </span>
          <span className="pill bg-surface-2 text-muted">
            Class Avg {TEST.average}
          </span>
        </div>
      </div>

      <div className="card p-4">
        <h2 className="mb-3 text-sm font-bold">Section-wise</h2>
        <div className="space-y-3">
          {TEST.sections.map((s) => {
            const pct = Math.round((s.score / s.max) * 100);
            return (
              <div key={s.name}>
                <div className="mb-1 flex justify-between text-xs">
                  <span className="font-medium">{s.name}</span>
                  <span className="text-muted">
                    {s.score}/{s.max}
                  </span>
                </div>
                <div
                  className="h-2.5 w-full rounded-full"
                  style={{ backgroundColor: "var(--brand-primary-soft)" }}
                >
                  <div
                    className="h-2.5 rounded-full"
                    style={{
                      width: `${pct}%`,
                      backgroundColor: "var(--brand-primary)",
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div
        className="pill w-full justify-center py-2"
        style={{
          backgroundColor: "var(--brand-primary-soft)",
          color: "var(--brand-primary)",
        }}
      >
        ✓ Parents ko bhi result dikh raha hai
      </div>
    </div>
  );
}