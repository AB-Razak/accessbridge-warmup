import { db } from "../../_lib/db.js";
import { hashPassword, createSession } from "../../_lib/auth.js";
import { body, error, json } from "../../_lib/http.js";

export async function onRequestPost({ request, env }) {
  let stage = "validation";
  try {
    const input = await body(request);
    const email = input?.email?.trim().toLowerCase();
    const password = input?.password || "";
    if (!email || !/^\S+@\S+\.\S+$/.test(email)) return error("Enter a valid email address.");
    if (password.length < 8) return error("Use a password with at least 8 characters.");
    const sql = db(env);
    stage = "checking the email";
    const exists = await sql`SELECT id FROM users WHERE email = ${email}`;
    if (exists.length) return error("An account with this email already exists.", 409);
    stage = "securing the password";
    const { hash, salt } = await hashPassword(password);
    stage = "creating the account";
    const users = await sql`INSERT INTO users (email, password_hash, password_salt)
      VALUES (${email}, ${hash}, ${salt}) RETURNING id, email`;
    stage = "starting the session";
    return json({ user: users[0] }, 201, { "set-cookie": await createSession(users[0].id, env) });
  } catch (caught) {
    console.error("Signup failed", caught);
    return error(`Unable to create the account while ${stage}.`, 500);
  }
}
