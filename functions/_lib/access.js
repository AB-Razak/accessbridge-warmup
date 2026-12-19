export async function listAccess(sql, listId, userId) {
  const list = (await sql`SELECT id, user_id, name FROM lists WHERE id = ${listId}`)[0];
  if (!list) return null;
  if (list.user_id === userId) return { ...list, owner: true, role: "owner" };
  const share = (await sql`SELECT role FROM list_shares WHERE list_id = ${listId} AND user_id = ${userId}`)[0];
  return share ? { ...list, owner: false, role: share.role } : null;
}
export const canEdit = (access) => access && (access.owner || access.role === "editor");
