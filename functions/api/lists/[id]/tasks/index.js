import { currentUser } from "../../../../_lib/auth.js";
import { db } from "../../../../_lib/db.js";
import { canEdit, listAccess } from "../../../../_lib/access.js";
import { body, error, json } from "../../../../_lib/http.js";
export async function onRequestPost({ request, env, params }) {
  const user = await currentUser(request, env); if (!user) return error("Please sign in.", 401); const input = await body(request); const text = input?.text?.trim(); if (!text) return error("Write a task first.");
  const sql = db(env); if (!canEdit(await listAccess(sql, params.id, user.id))) return error("You do not have edit permission.", 403);
  const dueDate = /^\d{4}-\d{2}-\d{2}$/.test(input?.dueDate || "") ? input.dueDate : null;
  const task = (await sql`INSERT INTO tasks (list_id, text, due_date, position) VALUES (${params.id}, ${text}, ${dueDate}, COALESCE((SELECT MAX(position) + 1 FROM tasks WHERE list_id = ${params.id}), 1)) RETURNING id, text, completed, due_date, position`)[0]; return json({ task }, 201);
}
