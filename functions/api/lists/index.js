import { currentUser } from "../../_lib/auth.js";
import { db } from "../../_lib/db.js";
import { body, error, json } from "../../_lib/http.js";

export async function onRequestGet({ request, env }) {
  const user = await currentUser(request, env); if (!user) return error("Please sign in.", 401);
  const lists = await db(env)`SELECT l.id, l.name, l.created_at, l.user_id = ${user.id} AS owner, COALESCE(s.role, 'owner') AS role, COUNT(t.id) FILTER (WHERE NOT t.completed)::int AS open_count
    FROM lists l LEFT JOIN list_shares s ON s.list_id = l.id AND s.user_id = ${user.id} LEFT JOIN tasks t ON t.list_id = l.id WHERE l.user_id = ${user.id} OR s.user_id = ${user.id}
    GROUP BY l.id, s.role ORDER BY l.created_at ASC`;
  return json({ lists });
}

export async function onRequestPost({ request, env }) {
  const user = await currentUser(request, env); if (!user) return error("Please sign in.", 401);
  const name = (await body(request))?.name?.trim(); if (!name) return error("Give your list a name.");
  const list = (await db(env)`INSERT INTO lists (user_id, name) VALUES (${user.id}, ${name}) RETURNING id, name`)[0];
  return json({ list }, 201);
}
