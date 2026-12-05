import { db, num, type Row } from "./db";
import { getSubjects, type SubjectRow } from "./data";
import { computeResult, rankResults, type StudentResult } from "./grading";

export type ClassResults = {
  subjects: SubjectRow[];
  students: Row[];
  results: Map<number, StudentResult>;
  ranked: StudentResult[];
};

/** একটি পরীক্ষার একটি ক্লাসের (ঐচ্ছিক: শাখার) পূর্ণ ফলাফল ও মেধাক্রম */
export async function getClassResults(examId: number, classId: number, sectionId: number | null): Promise<ClassResults> {
  const sql = db();
  const subjects = await getSubjects(classId);
  const students = sectionId
    ? await sql`SELECT s.id, s.admission_no, s.name, s.roll, s.father_name, s.mother_name, s.section_id, sec.name AS section_name
        FROM students s LEFT JOIN sections sec ON sec.id = s.section_id
        WHERE s.class_id = ${classId} AND s.section_id = ${sectionId} AND s.status = 'active'
        ORDER BY s.roll NULLS LAST, s.name`
    : await sql`SELECT s.id, s.admission_no, s.name, s.roll, s.father_name, s.mother_name, s.section_id, sec.name AS section_name
        FROM students s LEFT JOIN sections sec ON sec.id = s.section_id
        WHERE s.class_id = ${classId} AND s.status = 'active'
        ORDER BY sec.name NULLS LAST, s.roll NULLS LAST, s.name`;
  const ids = students.map((s) => s.id as number);
  const marks = ids.length
    ? await sql`SELECT student_id, subject_id, marks FROM marks WHERE exam_id = ${examId} AND student_id = ANY(${ids})`
    : [];
  const byStudent = new Map<number, Map<number, number>>();
  for (const m of marks) {
    if (!byStudent.has(m.student_id)) byStudent.set(m.student_id, new Map());
    byStudent.get(m.student_id)!.set(m.subject_id, num(m.marks));
  }
  const results = new Map<number, StudentResult>();
  const subInfo = subjects.map((s) => ({ id: s.id, name: s.name, full_marks: s.full_marks, pass_marks: s.pass_marks }));
  for (const id of ids) {
    const r = computeResult(id, subInfo, byStudent.get(id) ?? new Map());
    // কোনো নম্বরই না থাকলে মেধাক্রমে ধরা হবে না
    if ((byStudent.get(id)?.size ?? 0) > 0) results.set(id, r);
  }
  const ranked = rankResults([...results.values()]);
  return { subjects, students, results, ranked };
}
