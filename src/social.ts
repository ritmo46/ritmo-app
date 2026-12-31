// Seguidores y siguiendo con Supabase (tablas "profiles" y "follows"; ver supabase-seguidores.sql).
import { api, myId } from './clubs';

export type Person = { user_id: string; username: string; name: string };
const slug = (n: string) => (n || 'corredor').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '').slice(0, 20) || 'corredor';

// Crea o actualiza tu perfil público (para que te puedan encontrar). Devuelve tu @usuario.
export async function ensureProfile(name: string): Promise<string> {
  const uid = await myId();
  const cur: any[] = (await api(`profiles?user_id=eq.${uid}&select=username`)) || [];
  if (cur[0]) { await api(`profiles?user_id=eq.${uid}`, 'PATCH', { name }); return cur[0].username; }
  const base = slug(name);
  for (let i = 0; i < 6; i++) {
    const u = i === 0 ? base : base + Math.floor(100 + Math.random() * 900);
    try { await api('profiles', 'POST', { username: u, name }); return u; } catch (e: any) { if (i === 5) throw e; }
  }
  return base;
}
export async function counts(): Promise<{ followers: number; following: number }> {
  const uid = await myId();
  const a: any[] = (await api(`follows?followed=eq.${uid}&select=follower`)) || [];
  const b: any[] = (await api(`follows?follower=eq.${uid}&select=followed`)) || [];
  return { followers: a.length, following: b.length };
}
export async function search(q: string): Promise<Person[]> {
  const uid = await myId(); const k = q.trim().replace(/[^\p{L}\p{N} _.-]/gu, '');
  if (k.length < 2) return [];
  const r: any[] = (await api(`profiles?or=(username.ilike.*${encodeURIComponent(k)}*,name.ilike.*${encodeURIComponent(k)}*)&select=user_id,username,name&limit=25`)) || [];
  return r.filter((p) => p.user_id !== uid);
}
export async function followingIds(): Promise<string[]> { const uid = await myId(); return ((await api(`follows?follower=eq.${uid}&select=followed`)) || []).map((x: any) => x.followed); }
export async function followersList(): Promise<Person[]> { const uid = await myId(); const ids: string[] = ((await api(`follows?followed=eq.${uid}&select=follower`)) || []).map((x: any) => x.follower); return people(ids); }
export async function followingList(): Promise<Person[]> { return people(await followingIds()); }
async function people(ids: string[]): Promise<Person[]> { if (!ids.length) return []; return (await api(`profiles?user_id=in.(${ids.join(',')})&select=user_id,username,name`)) || []; }
export const follow = (id: string) => api('follows', 'POST', { followed: id });
export async function unfollow(id: string) { const uid = await myId(); await api(`follows?follower=eq.${uid}&followed=eq.${id}`, 'DELETE'); }
