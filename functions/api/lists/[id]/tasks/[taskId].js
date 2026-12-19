import { currentUser } from "../../../../_lib/auth.js";
import { db } from "../../../../_lib/db.js";
import { body, error, json } from "../../../../_lib/http.js";
const owner = (sql, id, taskId, userId) => sql`SELECT t.id FROM tasks t JOIN lists l ON l.id = t.list_id WHERE t.id = ${taskId} AND t.list_id = ${id} AND l.user_id = ${userId}`;
export async function onRequestPut({ request, env, params }) {
  const user = await currentUser(request, env); if (!user) return error("Please sign in.", 401); const input = await body(request); const sql = db(env);
  if (!(await owner(sql, params.id, params.taskId, user.id))[0]) return error("Task not found.", 404);
  const text = input?.text?.trim(); const completed = input?.completed; const dueDate = /^\d{4}-\d{2}-\d{2}$/.test(input?.dueDate || "") ? input.dueDate : null;
  if (!text) return error("Task text cannot be empty.");
  const task = (await sql`UPDATE tasks SET text = ${text}, completed = ${Boolean(completed)}, due_date = ${dueDate}, updated_at = NOW() WHERE id = ${params.taskId} RETURNING id, text, completed, due_date, position`)[0]; return json({ task });
}
export async function onRequestDelete({ request, env, params }) {
  const user = await currentUser(request, env); if (!user) return error("Please sign in.", 401); const sql = db(env);
  if (!(await owner(sql, params.id, params.taskId, user.id))[0]) return error("Task not found.", 404);
  await sql`DELETE FROM tasks WHERE id = ${params.taskId}`; return json({ ok: true });
}
