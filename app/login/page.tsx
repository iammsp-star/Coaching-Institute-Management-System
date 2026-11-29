"use client";

import { useState } from "react";
import { BrandLogo } from "@/components/brand-logo";
import { useBranding } from "@/components/branding-provider";

type Role = "Student" | "Parent" | "Teacher" | "Malik";
const ROLES: Role[] = ["Student", "Parent", "Teacher", "Malik"];

export default function LoginPage() {
  const { branding } = useBranding();
  const [step, setStep] = useState<"phone" | "otp">("phone");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [role, setRole] = useState<Role>("Student");

  const validPhone = /^[6-9]\d{9}$/.test(phone);

  return (
    <main className="min-h-dvh flex flex-col items-center justify-center px-6 py-10">
      <div className="w-full max-w-sm">
        <div className="flex flex-col items-center text-center mb-8">
          <BrandLogo size={72} className="mb-4 shadow-card" />
          <h1 className="text-2xl font-extrabold tracking-tight">
            {branding.coachingName}
          </h1>
          {branding.tagline ? (
            <p className="text-sm text-muted mt-1">{branding.tagline}</p>
          ) : null}
        </div>

        <div className="card p-6">
          {step === "phone" ? (
            <div className="space-y-4">
              <label className="block text-sm font-medium text-muted">
                Mobile Number
              </label>
              <div className="flex items-center gap-2 rounded-card border bg-surface-2 px-3">
                <span className="text-muted font-medium">+91</span>
                <input
                  autoFocus
                  inputMode="numeric"
                  placeholder="XXXXX XXXXX"
                  value={phone}
                  onChange={(e) =>
                    setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))
                  }
                  className="flex-1 bg-transparent py-3 outline-none placeholder:text-muted/70"
                />
              </div>

              <div>
                <p className="text-sm font-medium text-muted mb-2">
                  Login as
                </p>
                <div className="grid grid-cols-4 gap-2">
                  {ROLES.map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => setRole(r)}
                      className="pill justify-center border py-2"
                      style={
                        role === r
                          ? {
                              backgroundColor: "var(--brand-primary)",
                              color: "var(--brand-primary-foreground)",
                              borderColor: "var(--brand-primary)",
                            }
                          : {}
                      }
                    >
                      {r}
                    </button>
                  ))}
                </div>
              </div>

              <button
                className="btn-primary w-full"
                disabled={!validPhone}
                onClick={() => setStep("otp")}
              >
                Send OTP
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              <button
                className="text-sm text-muted"
                onClick={() => setStep("phone")}
              >
                ← Change number
              </button>
              <p className="text-sm text-muted">
                Enter the 4-digit code sent to +91 {phone}
              </p>
              <input
                autoFocus
                inputMode="numeric"
                placeholder="• • • •"
                value={otp}
                onChange={(e) =>
                  setOtp(e.target.value.replace(/\D/g, "").slice(0, 4))
                }
                className="w-full rounded-card border bg-surface-2 px-3 py-3 text-center text-2xl tracking-[0.5em] outline-none"
              />
              <button
                className="btn-primary w-full"
                disabled={otp.length !== 4}
                onClick={() => {
                  // TODO: verify OTP + route by role
                  setOtp("");
                }}
              >
                Verify & Continue
              </button>
            </div>
          )}
        </div>

        <p className="text-center text-xs text-muted mt-6">
          Secured by {branding.coachingName}
        </p>
        <p className="text-center text-xs mt-3">
          <a href="/malik/branding" className="text-muted underline">
            Owner? Customize this app →
          </a>
        </p>
      </div>
    </main>
  );
}