import { db } from "./db.js";
import { cookie } from "./http.js";
import { createClerkClient, verifyToken } from "@clerk/backend";

const encoder = new TextEncoder();
const decoder = new TextDecoder();

function bytesToBase64(bytes) {
  return btoa(String.fromCharCode(...new Uint8Array(bytes)));
}

function base64ToBytes(value) {
  return Uint8Array.from(atob(value), (char) => char.charCodeAt(0));
}

export async function hashPassword(password, salt = crypto.getRandomValues(new Uint8Array(16))) {
  const key = await crypto.subtle.importKey("raw", encoder.encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", salt, iterations: 10000, hash: "SHA-256" }, key, 256);
  return { hash: bytesToBase64(bits), salt: bytesToBase64(salt) };
}

export async function matchesPassword(password, hash, salt) {
  const candidate = await hashPassword(password, base64ToBytes(salt));
  return crypto.subtle.timingSafeEqual
    ? crypto.subtle.timingSafeEqual(encoder.encode(candidate.hash), encoder.encode(hash))
    : candidate.hash === hash;
}

export async function tokenHash(token) {
  return bytesToBase64(await crypto.subtle.digest("SHA-256", encoder.encode(token)));
}

function readCookie(request, name) {
  const found = (request.headers.get("cookie") || "").split("; ").find((part) => part.startsWith(`${name}=`));
  return found?.slice(name.length + 1);
}

export async function currentUser(request, env) {
  const bearer = request.headers.get("authorization");
  if (bearer?.startsWith("Bearer ") && env.CLERK_SECRET_KEY) {
    const claims = await verifyToken(bearer.slice(7), { secretKey: env.CLERK_SECRET_KEY, authorizedParties: [new URL(request.url).origin] });
    const sql = db(env);
    let user = (await sql`SELECT id, email FROM users WHERE clerk_id = ${claims.sub}`)[0];
    if (!user) { const clerkUser = await createClerkClient({ secretKey: env.CLERK_SECRET_KEY }).users.getUser(claims.sub); const email = clerkUser.primaryEmailAddress?.emailAddress || claims.sub; user = (await sql`INSERT INTO users (email, password_hash, password_salt, clerk_id) VALUES (${email}, 'clerk', 'clerk', ${claims.sub}) RETURNING id, email`)[0]; }
    return user;
  }
  const token = readCookie(request, "accessbridge_session");
  if (!token) return null;
  const sql = db(env);
  const rows = await sql`
    SELECT u.id, u.email FROM sessions s
    JOIN users u ON u.id = s.user_id
    WHERE s.token_hash = ${await tokenHash(token)} AND s.expires_at > NOW()
  `;
  return rows[0] || null;
}

export async function createSession(userId, env) {
  const token = crypto.randomUUID() + crypto.randomUUID();
  const sql = db(env);
  await sql`INSERT INTO sessions (user_id, token_hash, expires_at)
    VALUES (${userId}, ${await tokenHash(token)}, NOW() + INTERVAL '14 days')`;
  return cookie("accessbridge_session", token, 60 * 60 * 24 * 14);
}

export async function clearSession(request, env) {
  const token = readCookie(request, "accessbridge_session");
  if (token) await db(env)`DELETE FROM sessions WHERE token_hash = ${await tokenHash(token)}`;
  return cookie("accessbridge_session", "", 0);
}
