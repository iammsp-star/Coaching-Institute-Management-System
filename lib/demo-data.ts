import { DEMO_COACHING_ID } from "@/lib/tenant";

export type Role = "student" | "parent" | "teacher" | "owner";

export const ROLE_LABELS: Record<Role, string> = {
  student: "Student",
  parent: "Parent",
  teacher: "Teacher",
  owner: "Owner",
};

export type TabDef = { key: string; label: string; icon: string };

export const NAV: Record<Role, TabDef[]> = {
  student: [
    { key: "timetable", label: "Aaj", icon: "📅" },
    { key: "notes", label: "Notes", icon: "📘" },
    { key: "result", label: "Result", icon: "📊" },
    { key: "profile", label: "Profile", icon: "👤" },
  ],
  parent: [
    { key: "attendance", label: "Attendance", icon: "✅" },
    { key: "fees", label: "Fees", icon: "💳" },
    { key: "result", label: "Result", icon: "📊" },
    { key: "profile", label: "Profile", icon: "👤" },
  ],
  teacher: [
    { key: "batches", label: "Batches", icon: "🏫" },
    { key: "attendance", label: "Attendance", icon: "✅" },
    { key: "marks", label: "Marks", icon: "📝" },
    { key: "notes", label: "Notes", icon: "📄" },
  ],
  owner: [
    { key: "fees", label: "Fees", icon: "💰" },
    { key: "announcement", label: "Announcement", icon: "📢" },
    { key: "branding", label: "App Customize", icon: "🎨" },
  ],
};

export const DEFAULT_TAB: Record<Role, string> = {
  student: "timetable",
  parent: "attendance",
  teacher: "batches",
  owner: "fees",
};

export type PitchStep = { role: Role; tab: string };

export const PITCH_ORDER: PitchStep[] = [
  { role: "owner", tab: "fees" },
  { role: "owner", tab: "branding" },
  { role: "owner", tab: "announcement" },
  { role: "teacher", tab: "attendance" },
  { role: "parent", tab: "attendance" },
  { role: "student", tab: "notes" },
];

export const PITCH_COPY: Record<string, { title: string; body: string }> = {
  "owner:fees": {
    title: "Fees ka Hisaab",
    body: "100 bachchon ka hisaab ek nazar mein — register ki zaroorat nahi, 1-tap mein sabko WhatsApp reminder.",
  },
  "owner:branding": {
    title: "Apna App Sajao",
    body: "Aapki coaching ka naam, logo, aur brand color — poora app aapke brand ka ban jayega.",
  },
  "owner:announcement": {
    title: "Broadcast Announcement",
    body: "WhatsApp group mein message gum hone ki tension khatam — sabko direct pinned notice.",
  },
  "teacher:attendance": {
    title: "Attendance Lena",
    body: "1 minute mein attendance, aur absent bachche ke parents ko turant automatic message.",
  },
  "teacher:notes": {
    title: "Notes Upload",
    body: "Teacher 10 second mein PDF notes ya DPP upload kare—WhatsApp group mein PDF dhoondhne ka jhanjhat khatam, seedha Student ke Notes tab mein NEW badge ke saath dikhega.",
  },
  "parent:attendance": {
    title: "Live Attendance",
    body: "Parents ko roz phone karne ki zaroorat nahi — live entry time aur direct UPI fee payment.",
  },
  "student:notes": {
    title: "Notes & Timetable",
    body: "Aaj ki class, room number aur saare subject-wise PDF notes ek jagah.",
  },
};

/* ----------------------------- Seed data ----------------------------- */

export type Batch = {
  id: string;
  coachingId: string;
  name: string;
  time: string;
  room: string;
  subjects: string[];
};

export const BATCHES: Batch[] = [
  { id: "b1", coachingId: DEMO_COACHING_ID, name: "Class 10 · Batch A", time: "4:00 PM", room: "Room 2", subjects: ["Maths", "Science"] },
  { id: "b2", coachingId: DEMO_COACHING_ID, name: "Class 12 · Science", time: "6:00 PM", room: "Room 1", subjects: ["Science"] },
];

export const TEACHER_SUBJECTS: string[] = Array.from(
  new Set(BATCHES.flatMap((b) => b.subjects))
);

/** Teacher ⇄ batch ⇄ subject assignments (the scoping source of truth). */
export type TeacherAssignment = {
  teacherId: string;
  coachingId: string;
  batchId: string;
  subject: string;
};

export const TEACHER_ASSIGNMENTS: TeacherAssignment[] = [
  { teacherId: "t1", coachingId: DEMO_COACHING_ID, batchId: "b1", subject: "Maths" },
  { teacherId: "t1", coachingId: DEMO_COACHING_ID, batchId: "b1", subject: "Science" },
  { teacherId: "t1", coachingId: DEMO_COACHING_ID, batchId: "b2", subject: "Science" },
];

/** Batches + subjects a given teacher may access within a coaching tenant. */
export function teacherScopedBatches(
  teacherId: string,
  coachingId: string = DEMO_COACHING_ID
): Batch[] {
  const ids = new Set(
    TEACHER_ASSIGNMENTS.filter(
      (a) => a.teacherId === teacherId && a.coachingId === coachingId
    ).map((a) => a.batchId)
  );
  return BATCHES.filter((b) => b.coachingId === coachingId && ids.has(b.id));
}

const FIRST = [
  "Aarav", "Vivaan", "Aditya", "Vihaan", "Arjun", "Sai", "Reyansh", "Ayaan",
  "Krishna", "Ishaan", "Rohan", "Kabir", "Ananya", "Diya", "Saanvi", "Pari",
  "Anika", "Navya", "Myra", "Riya", "Kiara", "Tanvi", "Ira", "Mira",
];
const LAST = [
  "Sharma", "Verma", "Gupta", "Singh", "Jain", "Patel", "Reddy", "Nair",
  "Iyer", "Das", "Mehta", "Chopra", "Bose", "Ghosh", "Rao", "Menon",
];

export type Student = {
  id: string;
  coachingId: string;
  name: string;
  phone: string;
  roll: number;
  batchId: string;
  parent: string;
};

function buildStudents(): Student[] {
  const out: Student[] = [];
  for (let i = 0; i < 100; i++) {
    const first = FIRST[i % FIRST.length];
    const last = LAST[(i * 7 + 3) % LAST.length];
    out.push({
      id: `s${i + 1}`,
      coachingId: DEMO_COACHING_ID,
      name: `${first} ${last}`,
      phone: `90000${String(10000 + i).padStart(5, "0")}`,
      roll: i + 1,
      batchId: i < 30 ? "b1" : "b2",
      parent: `${FIRST[(i + 5) % FIRST.length]} ${last}`,
    });
  }
  return out;
}

export const STUDENTS: Student[] = buildStudents();

export const DEMO_CHILD = STUDENTS[0]; // Aarav Sharma — parent's child

export type FeeStatus = "paid" | "pending";
export type Fee = {
  studentId: string;
  coachingId: string;
  name: string;
  amount: number;
  status: FeeStatus;
  month: string;
  dueDay: number;
  daysLate: number;
  paidOn?: string;
};

const MONTH = "November";
export const MONTH_NAME = MONTH;
export const FEE_AMOUNT = 2000;

export const FEES: Fee[] = STUDENTS.map((s, i) => {
  const pending = i >= 85; // last 15 pending
  return {
    studentId: s.id,
    coachingId: DEMO_COACHING_ID,
    name: s.name,
    amount: FEE_AMOUNT,
    status: pending ? "pending" : "paid",
    month: MONTH,
    dueDay: 10,
    daysLate: pending ? 12 + (i % 8) : 0,
    paidOn: pending ? undefined : `${MONTH} ${3 + (i % 7)}`,
  };
});

export const FEE_HISTORY = [
  { month: "October", amount: FEE_AMOUNT, paidOn: "Oct 5" },
  { month: "September", amount: FEE_AMOUNT, paidOn: "Sep 4" },
  { month: "August", amount: FEE_AMOUNT, paidOn: "Aug 6" },
];

export type NoteType = "pdf" | "dpp" | "link";

export type Note = {
  id: string;
  coachingId: string;
  batchId: string;
  subject: string;
  title: string;
  type: NoteType;
  size: string;
  date: string;
  isNew?: boolean;
  uploadedBy: string;
  url?: string;
};

export const NOTES: Note[] = [
  { id: "n1", coachingId: DEMO_COACHING_ID, batchId: "b1", subject: "Maths", title: "Ch 5 · Quadratic Equations", type: "pdf", size: "1.2 MB", date: "2 din pehle", isNew: true, uploadedBy: "t1" },
  { id: "n2", coachingId: DEMO_COACHING_ID, batchId: "b2", subject: "Science", title: "Ch 3 · Light & Reflection", type: "pdf", size: "2.4 MB", date: "4 din pehle", isNew: true, uploadedBy: "t1" },
  { id: "n3", coachingId: DEMO_COACHING_ID, batchId: "b1", subject: "Maths", title: "DPP 12 · Trigonometry", type: "dpp", size: "800 KB", date: "1 hafta pehle", uploadedBy: "t1" },
  { id: "n4", coachingId: DEMO_COACHING_ID, batchId: "b1", subject: "English", title: "Ch 2 · Tenses Revision", type: "pdf", size: "640 KB", date: "1 hafta pehle", uploadedBy: "t1" },
  { id: "n5", coachingId: DEMO_COACHING_ID, batchId: "b2", subject: "Science", title: "DPP 9 · Chemical Reactions", type: "dpp", size: "910 KB", date: "2 hafte pehle", uploadedBy: "t1" },
  { id: "n6", coachingId: DEMO_COACHING_ID, batchId: "b1", subject: "Maths", title: "Ch 4 · Linear Equations", type: "pdf", size: "1.1 MB", date: "3 hafte pehle", uploadedBy: "t1" },
];

export const NOTE_TYPE_LABELS: Record<NoteType, string> = {
  pdf: "PDF Notes",
  dpp: "DPP / Worksheet",
  link: "Reference Link",
};

export const TEST = {
  coachingId: DEMO_COACHING_ID,
  name: "Unit Test 3 · Maths",
  max: 100,
  obtained: 78,
  rank: 6,
  batchSize: 100,
  average: 64,
  sections: [
    { name: "Algebra", score: 32, max: 40 },
    { name: "Geometry", score: 24, max: 30 },
    { name: "Statistics", score: 22, max: 30 },
  ],
};

export type DayStatus = "present" | "absent" | "holiday";
export const ATTENDANCE_CALENDAR: { day: number; status: DayStatus }[] =
  Array.from({ length: 29 }, (_, i) => {
    const day = i + 1;
    if (day % 7 === 0) return { day, status: "holiday" as DayStatus };
    if (day === 12 || day === 19) return { day, status: "absent" as DayStatus };
    return { day, status: "present" as DayStatus };
  });

export const PINNED_ANNOUNCEMENT =
  "Kal class 5 baje se hogi (4 ki jagah). Sabhi students time pe aayein.";

export const TIMETABLE = [
  { time: "4:00 – 5:00 PM", subject: "Maths", room: "Room 2", live: true },
  { time: "5:00 – 6:00 PM", subject: "Science", room: "Room 1", live: false },
  { time: "6:00 – 7:00 PM", subject: "English", room: "Room 3", live: false },
];