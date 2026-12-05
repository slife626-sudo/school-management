import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { getI18n } from "@/lib/i18n";
import { getActiveTeachers } from "@/lib/data";
import { deleteUserAction, saveUserAction } from "@/app/actions/admin";
import { ConfirmButton } from "@/components/ui";

export default async function UsersPage() {
  const me = await requireAdmin();
  const { t } = await getI18n();
  const [users, teachers] = await Promise.all([
    db()`SELECT id, name, email, role, teacher_id, active FROM users ORDER BY role, name`,
    getActiveTeachers(),
  ]);

  const teacherSelect = (def: number | null) => (
    <select name="teacher_id" defaultValue={def ?? ""} className="input">
      <option value="">{t("linkedTeacher")}: {t("none")}</option>
      {teachers.map((tc) => <option key={tc.id} value={tc.id}>{tc.name}</option>)}
    </select>
  );

  return (
    <div className="space-y-5">
      <h1 className="page-title">{t("users")}</h1>

      <form action={saveUserAction} className="card grid items-end gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <h2 className="font-bold sm:col-span-2 lg:col-span-3">➕ {t("addUser")}</h2>
        <input name="name" required placeholder={`${t("name")} *`} className="input" />
        <input name="email" type="email" required placeholder={`${t("email")} *`} className="input" />
        <input name="password" type="password" required minLength={6} placeholder={`${t("password")} *`} className="input" />
        <select name="role" defaultValue="teacher" className="input">
          <option value="teacher">{t("teacher")}</option>
          <option value="admin">{t("admin")}</option>
        </select>
        {teacherSelect(null)}
        <button className="btn-primary">{t("add")}</button>
      </form>

      <div className="space-y-3">
        {users.map((u) => (
          <div key={u.id} className="card flex flex-wrap items-center gap-3">
            <form action={saveUserAction} className="grid flex-1 items-center gap-2 sm:grid-cols-2 lg:grid-cols-7">
              <input type="hidden" name="id" value={u.id} />
              <input name="name" defaultValue={u.name} className="input" />
              <input name="email" type="email" defaultValue={u.email} className="input lg:col-span-2" />
              <select name="role" defaultValue={u.role} className="input" disabled={u.id === me.id}>
                <option value="teacher">{t("teacher")}</option>
                <option value="admin">{t("admin")}</option>
              </select>
              {teacherSelect(u.teacher_id)}
              <select name="active" defaultValue={u.active ? "1" : "0"} className="input" disabled={u.id === me.id}>
                <option value="1">{t("active")}</option>
                <option value="0">{t("inactive")}</option>
              </select>
              <button className="btn-secondary btn-sm">{t("save")}</button>
              <input
                name="password"
                type="password"
                minLength={6}
                placeholder={t("newPassword")}
                className="input sm:col-span-2 lg:col-span-3"
              />
            </form>
            {u.id !== me.id && (
              <form action={deleteUserAction}>
                <input type="hidden" name="id" value={u.id} />
                <ConfirmButton message={t("confirmDelete")}>{t("delete")}</ConfirmButton>
              </form>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
