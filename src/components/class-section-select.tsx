"use client";

import { useState } from "react";

type Opt = { id: number; name: string };
type Sec = { id: number; class_id: number; name: string };

/** ক্লাস বাছাই করলে শুধু সেই ক্লাসের শাখাগুলো দেখায় */
export function ClassSectionSelect({
  classes,
  sections,
  defaultClassId,
  defaultSectionId,
  labels,
  required = false,
  allowAll = false,
  compact = false,
}: {
  classes: Opt[];
  sections: Sec[];
  defaultClassId?: number | null;
  defaultSectionId?: number | null;
  labels: { class: string; section: string; select: string; all: string };
  required?: boolean;
  allowAll?: boolean;
  compact?: boolean;
}) {
  const [classId, setClassId] = useState<string>(defaultClassId ? String(defaultClassId) : "");
  const [sectionId, setSectionId] = useState<string>(defaultSectionId ? String(defaultSectionId) : "");
  const secs = sections.filter((s) => String(s.class_id) === classId);

  return (
    <>
      <div>
        {!compact && <label className="label">{labels.class}{required ? " *" : ""}</label>}
        <select
          name="class_id"
          className="input"
          required={required}
          value={classId}
          onChange={(e) => {
            setClassId(e.target.value);
            setSectionId("");
          }}
        >
          <option value="">{allowAll ? `${labels.class}: ${labels.all}` : labels.select}</option>
          {classes.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </div>
      <div>
        {!compact && <label className="label">{labels.section}</label>}
        <select name="section_id" className="input" value={sectionId} onChange={(e) => setSectionId(e.target.value)}>
          <option value="">{`${labels.section}: ${labels.all}`}</option>
          {secs.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </select>
      </div>
    </>
  );
}
