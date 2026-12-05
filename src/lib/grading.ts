// বাংলাদেশ শিক্ষা বোর্ডের গ্রেডিং পদ্ধতি (শতকরা হিসাবে)
export type Grade = { letter: string; point: number };

export function gradeFor(marks: number, fullMarks: number, passMarks: number): Grade {
  const pct = fullMarks > 0 ? (marks / fullMarks) * 100 : 0;
  if (marks < passMarks) return { letter: "F", point: 0 };
  if (pct >= 80) return { letter: "A+", point: 5 };
  if (pct >= 70) return { letter: "A", point: 4 };
  if (pct >= 60) return { letter: "A-", point: 3.5 };
  if (pct >= 50) return { letter: "B", point: 3 };
  if (pct >= 40) return { letter: "C", point: 2 };
  if (pct >= 33) return { letter: "D", point: 1 };
  return { letter: "F", point: 0 };
}

export function letterForGpa(gpa: number, failed: boolean): string {
  if (failed) return "F";
  if (gpa >= 5) return "A+";
  if (gpa >= 4) return "A";
  if (gpa >= 3.5) return "A-";
  if (gpa >= 3) return "B";
  if (gpa >= 2) return "C";
  if (gpa >= 1) return "D";
  return "F";
}

export type SubjectInfo = { id: number; name: string; full_marks: number; pass_marks: number };
export type StudentResult = {
  studentId: number;
  total: number;
  gpa: number;
  letter: string;
  failed: boolean;
  incomplete: boolean;
  subjects: { subjectId: number; marks: number | null; grade: Grade | null }[];
  position?: number;
};

export function computeResult(
  studentId: number,
  subjects: SubjectInfo[],
  marksBySubject: Map<number, number>,
): StudentResult {
  let total = 0;
  let points = 0;
  let failed = false;
  let incomplete = false;
  const rows = subjects.map((s) => {
    const m = marksBySubject.get(s.id);
    if (m == null) {
      incomplete = true;
      return { subjectId: s.id, marks: null, grade: null };
    }
    const g = gradeFor(m, s.full_marks, s.pass_marks);
    total += m;
    points += g.point;
    if (g.point === 0) failed = true;
    return { subjectId: s.id, marks: m, grade: g };
  });
  const gpaRaw = subjects.length ? points / subjects.length : 0;
  const gpa = failed ? 0 : Math.round(gpaRaw * 100) / 100;
  return {
    studentId,
    total,
    gpa,
    letter: letterForGpa(gpa, failed),
    failed,
    incomplete,
    subjects: rows,
  };
}

/** মেধাক্রম: পাস করা শিক্ষার্থীরা আগে (GPA, তারপর মোট নম্বর), ফেল করা শিক্ষার্থীরা পরে */
export function rankResults(results: StudentResult[]): StudentResult[] {
  const sorted = [...results].sort((a, b) => {
    if (a.failed !== b.failed) return a.failed ? 1 : -1;
    if (b.gpa !== a.gpa) return b.gpa - a.gpa;
    return b.total - a.total;
  });
  sorted.forEach((r, i) => (r.position = i + 1));
  return sorted;
}
