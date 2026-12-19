import { db } from "../../_lib/db.js";
import { createSession, matchesPassword } from "../../_lib/auth.js";
import { body, error, json } from "../../_lib/http.js";

export async function onRequestPost({ request, env }) {
  const input = await body(request);
  const email = input?.email?.trim().toLowerCase();
  const user = email && (await db(env)`SELECT id, email, password_hash, password_salt FROM users WHERE email = ${email}`)[0];
  if (!user || !(await matchesPassword(input?.password || "", user.password_hash, user.password_salt))) {
    return error("Incorrect email or password.", 401);
  }
  return json({ user: { id: user.id, email: user.email } }, 200, { "set-cookie": await createSession(user.id, env) });
}
