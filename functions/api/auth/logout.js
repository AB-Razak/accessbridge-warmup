import { clearSession } from "../../_lib/auth.js";
import { json } from "../../_lib/http.js";
export async function onRequestPost({ request, env }) { return json({ ok: true }, 200, { "set-cookie": await clearSession(request, env) }); }
