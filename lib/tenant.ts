import type { Role } from "@/lib/demo-data";

/** Dedicated tenant that holds all pitch/demo data (never real institute data). */
export const DEMO_COACHING_ID = "00000000-0000-0000-0000-0000000000d1";

export type CoachingContext = {
  coachingId: string;
  role: Role;
  userId: string;
};

/** The demo persona ids (match supabase/schema.sql seed). */
export const DEMO_USERS: Record<Role, string> = {
  owner: "00000000-0000-0000-0000-0000000000a1",
  teacher: "00000000-0000-0000-0000-0000000000a2",
  student: "00000000-0000-0000-0000-0000000000s1",
  parent: "00000000-0000-0000-0000-0000000000p1",
};

export function demoContext(role: Role): CoachingContext {
  return { coachingId: DEMO_COACHING_ID, role, userId: DEMO_USERS[role] };
}

/** Roles allowed to see raw student/parent phone numbers. */
export function canSeeContactDetails(role: Role): boolean {
  return role === "owner";
}

/** Roles allowed to write attendance / marks. */
export function canWriteAcademic(role: Role): boolean {
  return role === "owner" || role === "teacher";
}

/** Roles allowed to manage billing. */
export function canManageFees(role: Role): boolean {
  return role === "owner";
}

/** Roles allowed to broadcast announcements. */
export function canBroadcast(role: Role): boolean {
  return role === "owner";
}

/** Guard that a coaching id in a query matches the caller's tenant. */
export function assertSameTenant(expected: string, actual: string): void {
  if (expected !== actual) {
    throw new Error("Cross-tenant access blocked");
  }
}