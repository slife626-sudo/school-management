import { db, type Row } from "./db";

export type ClassRow = { id: number; name: string; sort_order: number };
export type SectionRow = { id: number; class_id: number; name: string; class_teacher_id: number | null };
export type SubjectRow = {
  id: number;
  class_id: number;
  name: string;
  code: string;
  full_marks: number;
  pass_marks: number;
  sort_order: number;
};

export async function getClasses(): Promise<ClassRow[]> {
  return (await db()`SELECT id, name, sort_order FROM classes ORDER BY sort_order, id`) as ClassRow[];
}

export async function getSections(): Promise<SectionRow[]> {
  return (await db()`SELECT s.id, s.class_id, s.name, s.class_teacher_id FROM sections s
    JOIN classes c ON c.id = s.class_id ORDER BY c.sort_order, s.name`) as SectionRow[];
}

export async function getSubjects(classId: number): Promise<SubjectRow[]> {
  return (await db()`SELECT id, class_id, name, code, full_marks, pass_marks, sort_order
    FROM subjects WHERE class_id = ${classId} ORDER BY sort_order, id`) as SubjectRow[];
}

export async function getActiveTeachers(): Promise<{ id: number; name: string }[]> {
  return (await db()`SELECT id, name FROM teachers WHERE status = 'active' ORDER BY name`) as {
    id: number;
    name: string;
  }[];
}

/** একটি ক্লাস/শাখার সক্রিয় শিক্ষার্থী (রোল অনুযায়ী) */
export async function getClassStudents(classId: number, sectionId: number | null): Promise<Row[]> {
  const sql = db();
  if (sectionId) {
    return sql`SELECT id, admission_no, name, roll FROM students
      WHERE status = 'active' AND class_id = ${classId} AND section_id = ${sectionId}
      ORDER BY roll NULLS LAST, name`;
  }
  return sql`SELECT id, admission_no, name, roll FROM students
    WHERE status = 'active' AND class_id = ${classId}
    ORDER BY roll NULLS LAST, name`;
}
