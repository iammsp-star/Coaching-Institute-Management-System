import {
  BATCHES,
  Batch,
  DEMO_CHILD,
  FEES,
  Fee,
  NOTES,
  Note,
  STUDENTS,
  Student,
  TEST,
  teacherScopedBatches,
} from "@/lib/demo-data";
import {
  CoachingContext,
  canSeeContactDetails,
  DEMO_COACHING_ID,
} from "@/lib/tenant";

/**
 * Tenant- and role-scoped data access contract.
 * Every method receives a CoachingContext and MUST filter by coachingId and
 * the caller's role. A Supabase implementation can replace LocalTenantRepository
 * without changing callers; RLS enforces the same rules server-side.
 */
export interface TenantRepository {
  getBatches(ctx: CoachingContext): Promise<Batch[]>;
  getStudents(ctx: CoachingContext): Promise<Student[]>;
  getFees(ctx: CoachingContext): Promise<Fee[]>;
  getNotes(ctx: CoachingContext): Promise<Note[]>;
  getTestResults(ctx: CoachingContext): Promise<typeof TEST>;
}

export class LocalTenantRepository implements TenantRepository {
  async getBatches(ctx: CoachingContext): Promise<Batch[]> {
    if (ctx.role === "teacher") {
      return teacherScopedBatches(ctx.userId, ctx.coachingId);
    }
    return BATCHES.filter((b) => b.coachingId === ctx.coachingId);
  }

  async getStudents(ctx: CoachingContext): Promise<Student[]> {
    const inTenant = STUDENTS.filter((s) => s.coachingId === ctx.coachingId);
    let scoped: Student[] = [];
    switch (ctx.role) {
      case "owner":
        scoped = inTenant;
        break;
      case "teacher": {
        const ids = new Set(
          (await this.getBatches(ctx)).map((b) => b.id)
        );
        scoped = inTenant.filter((s) => ids.has(s.batchId));
        break;
      }
      case "student":
        scoped = inTenant.filter((s) => s.id === ctx.userId);
        break;
      case "parent":
        scoped = inTenant.filter((s) => s.id === DEMO_CHILD.id);
        break;
    }
    // Strip contact details for anyone who is not authorized.
    if (!canSeeContactDetails(ctx.role)) {
      scoped = scoped.map((s) => ({ ...s, phone: "" }));
    }
    return scoped;
  }

  async getFees(ctx: CoachingContext): Promise<Fee[]> {
    const inTenant = FEES.filter((f) => f.coachingId === ctx.coachingId);
    if (ctx.role === "owner") return inTenant;
    if (ctx.role === "student")
      return inTenant.filter((f) => f.studentId === ctx.userId);
    if (ctx.role === "parent")
      return inTenant.filter((f) => f.studentId === DEMO_CHILD.id);
    return [];
  }

  async getNotes(ctx: CoachingContext): Promise<Note[]> {
    return NOTES.filter((n) => n.coachingId === ctx.coachingId);
  }

  async getTestResults(ctx: CoachingContext): Promise<typeof TEST> {
    return { ...TEST, coachingId: ctx.coachingId };
  }
}

export const tenantRepository: TenantRepository = new LocalTenantRepository();

/** Re-export so callers can assert the active demo tenant. */
export { DEMO_COACHING_ID };