export function json(data, status = 200, headers = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", ...headers },
  });
}

export function error(message, status = 400) {
  return json({ error: message }, status);
}

export async function body(request) {
  try {
    return await request.json();
  } catch {
    return null;
  }
}

export function cookie(name, value, maxAge = 0) {
  return `${name}=${value}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${maxAge}`;
}
