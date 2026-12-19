import { currentUser } from "../../../../_lib/auth.js";
import { db } from "../../../../_lib/db.js";
import { canEdit, listAccess } from "../../../../_lib/access.js";
import { body, error, json } from "../../../../_lib/http.js";
const owner = async (sql, id, taskId, userId) => (await listAccess(sql, id, userId)) && (await sql`SELECT id FROM tasks WHERE id = ${taskId} AND list_id = ${id}`)[0];
export async function onRequestPut({ request, env, params }) {
  const user = await currentUser(request, env); if (!user) return error("Please sign in.", 401); const input = await body(request); const sql = db(env);
  if (!canEdit(await listAccess(sql, params.id, user.id)) || !await owner(sql, params.id, params.taskId, user.id)) return error("You do not have edit permission.", 403);
  const text = input?.text?.trim(); const completed = input?.completed; const dueDate = /^\d{4}-\d{2}-\d{2}$/.test(input?.dueDate || "") ? input.dueDate : null;
  if (!text) return error("Task text cannot be empty.");
  const task = (await sql`UPDATE tasks SET text = ${text}, completed = ${Boolean(completed)}, due_date = ${dueDate}, updated_at = NOW() WHERE id = ${params.taskId} RETURNING id, text, completed, due_date, position`)[0]; return json({ task });
}
export async function onRequestDelete({ request, env, params }) {
  const user = await currentUser(request, env); if (!user) return error("Please sign in.", 401); const sql = db(env);
  if (!canEdit(await listAccess(sql, params.id, user.id)) || !await owner(sql, params.id, params.taskId, user.id)) return error("You do not have edit permission.", 403);
  await sql`DELETE FROM tasks WHERE id = ${params.taskId}`; return json({ ok: true });
}
