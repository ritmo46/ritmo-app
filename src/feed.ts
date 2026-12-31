// Actividad de amigos (de tus clubes) y kudos, con Supabase. Necesita las tablas "feed" y "kudos" (ver SQL).
import { api, myClubIds, myId } from './clubs';

export type FeedItem = { id: number; user_id: string; name: string; kind: string; title: string; km: number; time: string; created_at: string; kudos: number; mine: boolean };

// Publica una actividad nueva para los miembros de tus clubes. Silencioso si no hay servidor o no estás en clubes.
export async function postFeed(a: { kind: string; t?: string; title?: string; km: number; time: string }, who: string, social = false) {
  try { if (!social && !(await myClubIds()).length) return; await api('feed', 'POST', { name: who, kind: a.kind, title: a.t || a.title || 'Actividad', km: Math.round(a.km * 100) / 100, time: a.time }); } catch {}
}
export async function listFeed(): Promise<FeedItem[]> {
  const uid = await myId();
  const rows: any[] = (await api('feed?select=id,user_id,name,kind,title,km,time,created_at,kudos(count)&order=id.desc&limit=60')) || [];
  const mine: any[] = (await api(`kudos?user_id=eq.${uid}&select=feed_id`)) || [];
  const set = new Set(mine.map((m) => m.feed_id));
  return rows.map((r) => ({ id: r.id, user_id: r.user_id, name: r.name, kind: r.kind, title: r.title, km: Number(r.km), time: r.time, created_at: r.created_at, kudos: r.kudos?.[0]?.count ?? 0, mine: set.has(r.id) }));
}
export const giveKudos = (id: number) => api('kudos', 'POST', { feed_id: id });
export async function removeKudos(id: number) { const uid = await myId(); await api(`kudos?feed_id=eq.${id}&user_id=eq.${uid}`, 'DELETE'); }
