import { currentUser } from "../../../_lib/auth.js";
import { db } from "../../../_lib/db.js";
import { canEdit, listAccess } from "../../../_lib/access.js";
import { body, error, json } from "../../../_lib/http.js";
export async function onRequestPut({ request, env, params }) {
  const user = await currentUser(request, env); if (!user) return error("Please sign in.", 401);
  const ids = (await body(request))?.taskIds; if (!Array.isArray(ids)) return error("Provide task order.");
  const sql = db(env); if (!canEdit(await listAccess(sql, params.id, user.id))) return error("You do not have edit permission.", 403);
  const tasks = await sql`SELECT id FROM tasks WHERE list_id = ${params.id}`; if (tasks.length !== ids.length || !ids.every((id) => tasks.some((task) => task.id === id))) return error("Invalid task order.");
  await Promise.all(ids.map((id, index) => sql`UPDATE tasks SET position = ${index + 1} WHERE id = ${id}`)); return json({ ok: true });
}
