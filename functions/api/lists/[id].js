import { currentUser } from "../../_lib/auth.js";
import { db } from "../../_lib/db.js";
import { body, error, json } from "../../_lib/http.js";

async function owned(sql, id, userId) { return (await sql`SELECT id FROM lists WHERE id = ${id} AND user_id = ${userId}`)[0]; }
export async function onRequestGet({ request, env, params }) {
  const user = await currentUser(request, env); if (!user) return error("Please sign in.", 401); const sql = db(env);
  const list = await owned(sql, params.id, user.id); if (!list) return error("List not found.", 404);
  const tasks = await sql`SELECT id, text, completed, due_date, position FROM tasks WHERE list_id = ${params.id} ORDER BY completed ASC, position ASC, created_at ASC`;
  return json({ tasks });
}
export async function onRequestPut({ request, env, params }) {
  const user = await currentUser(request, env); if (!user) return error("Please sign in.", 401); const name = (await body(request))?.name?.trim(); if (!name) return error("Give your list a name.");
  const rows = await db(env)`UPDATE lists SET name = ${name} WHERE id = ${params.id} AND user_id = ${user.id} RETURNING id, name`;
  return rows[0] ? json({ list: rows[0] }) : error("List not found.", 404);
}
export async function onRequestDelete({ request, env, params }) {
  const user = await currentUser(request, env); if (!user) return error("Please sign in.", 401);
  const rows = await db(env)`DELETE FROM lists WHERE id = ${params.id} AND user_id = ${user.id} RETURNING id`;
  return rows[0] ? json({ ok: true }) : error("List not found.", 404);
}
