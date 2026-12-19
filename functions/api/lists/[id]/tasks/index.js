import { currentUser } from "../../../../_lib/auth.js";
import { db } from "../../../../_lib/db.js";
import { body, error, json } from "../../../../_lib/http.js";
export async function onRequestPost({ request, env, params }) {
  const user = await currentUser(request, env); if (!user) return error("Please sign in.", 401); const text = (await body(request))?.text?.trim(); if (!text) return error("Write a task first.");
  const sql = db(env); const list = await sql`SELECT id FROM lists WHERE id = ${params.id} AND user_id = ${user.id}`; if (!list[0]) return error("List not found.", 404);
  const task = (await sql`INSERT INTO tasks (list_id, text) VALUES (${params.id}, ${text}) RETURNING id, text, completed`)[0]; return json({ task }, 201);
}
