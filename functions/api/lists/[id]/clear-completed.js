import { currentUser } from "../../../_lib/auth.js";
import { db } from "../../../_lib/db.js";
import { canEdit, listAccess } from "../../../_lib/access.js";
import { error, json } from "../../../_lib/http.js";

export async function onRequestDelete({ request, env, params }) {
  const user = await currentUser(request, env); if (!user) return error("Please sign in.", 401);
  const sql = db(env); if (!canEdit(await listAccess(sql, params.id, user.id))) return error("You do not have edit permission.", 403);
  await sql`DELETE FROM tasks WHERE list_id = ${params.id} AND completed = TRUE`;
  return json({ ok: true });
}
