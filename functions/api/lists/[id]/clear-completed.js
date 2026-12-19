import { currentUser } from "../../../_lib/auth.js";
import { db } from "../../../_lib/db.js";
import { error, json } from "../../../_lib/http.js";

export async function onRequestDelete({ request, env, params }) {
  const user = await currentUser(request, env); if (!user) return error("Please sign in.", 401);
  const sql = db(env);
  const list = await sql`SELECT id FROM lists WHERE id = ${params.id} AND user_id = ${user.id}`;
  if (!list[0]) return error("List not found.", 404);
  await sql`DELETE FROM tasks WHERE list_id = ${params.id} AND completed = TRUE`;
  return json({ ok: true });
}
