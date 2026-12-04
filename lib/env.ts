export function appMode(): "demo" | "client" {
  return process.env.NEXT_PUBLIC_APP_MODE === "client" ? "client" : "demo";
}

export const isDemoMode = (): boolean => appMode() === "demo";

export function defaultCoachingId(): string {
  const fromEnv = process.env.NEXT_PUBLIC_DEFAULT_COACHING_ID;
  if (fromEnv) return fromEnv;
  return isDemoMode() ? "00000000-0000-0000-0000-0000000000d1" : "";
}