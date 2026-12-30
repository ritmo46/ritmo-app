// Clubes compartidos con Supabase (gratis). Sin librerías: solo fetch.
import AsyncStorage from '@react-native-async-storage/async-storage';

export const SB_URL = 'https://dbqvqedanzymgbbljgrz.supabase.co';
export const SB_KEY = 'sb_publishable_TIMvhTGWhoxmw8rtTwzXDA_Pp6qSgjj'; // clave pública: segura dentro de la app (las reglas RLS protegen los datos)

type Ses = { access_token: string; refresh_token: string; expires_at: number; uid: string };
let ses: Ses | null = null;
const KEY = 'ritmo-sb';

export const H = { apikey: SB_KEY, 'Content-Type': 'application/json' };
export const save = async (j: any) => {
  ses = { access_token: j.access_token, refresh_token: j.refresh_token, expires_at: j.expires_at || Math.floor(Date.now() / 1000) + (j.expires_in || 3600), uid: j.user?.id || ses?.uid || '' };
  try { await AsyncStorage.setItem(KEY, JSON.stringify(ses)); } catch {}
};

export async function session(): Promise<Ses> {
  if (!ses) { try { const v = await AsyncStorage.getItem(KEY); if (v) ses = JSON.parse(v); } catch {} }
  const now = Math.floor(Date.now() / 1000);
  if (ses && ses.expires_at - 60 > now) return ses;
  if (ses) {
    const r = await fetch(`${SB_URL}/auth/v1/token?grant_type=refresh_token`, { method: 'POST', headers: H, body: JSON.stringify({ refresh_token: ses.refresh_token }) });
    if (r.ok) { const j = await r.json(); await save(j); return ses!; }
  }
  const r = await fetch(`${SB_URL}/auth/v1/signup`, { method: 'POST', headers: H, body: JSON.stringify({}) });
  if (!r.ok) { let m = ''; try { const j = await r.json(); m = j.msg || j.message || j.error_description || ''; } catch {} throw new Error(`No se pudo conectar con el servidor de clubes (${r.status}${m ? ': ' + m : ''}).`); }
  await save(await r.json());
  return ses!;
}

export async function api(path: string, method = 'GET', body?: any, prefer?: string) {
  const s = await session();
  const r = await fetch(`${SB_URL}/rest/v1/${path}`, {
    method,
    headers: { ...H, Authorization: `Bearer ${s.access_token}`, ...(prefer ? { Prefer: prefer } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!r.ok) { let m = ''; try { m = (await r.json()).message || ''; } catch {} throw new Error(m || `Error ${r.status}`); }
  const t = await r.text();
  return t ? JSON.parse(t) : null;
}

export type Club = { id: string; name: string; descr: string; members: number; owner: string; photo?: string | null };
export type Msg = { id: number; user_id: string; name: string; text: string; created_at: string };
export type Rank = { user_id: string; name: string; km: number };

export const myId = async () => (await session()).uid;
export async function listClubs(): Promise<Club[]> {
  let r: any;
  try { r = await api('clubs?select=id,name,descr,owner,photo,members(count)&order=created_at.desc&limit=100'); }
  catch { r = await api('clubs?select=id,name,descr,owner,members(count)&order=created_at.desc&limit=100'); }
  return (r || []).map((c: any) => ({ id: c.id, name: c.name, descr: c.descr, owner: c.owner, photo: c.photo ?? null, members: c.members?.[0]?.count ?? 0 }));
}
export async function myClubIds(): Promise<string[]> {
  const uid = await myId();
  const r = await api(`members?user_id=eq.${uid}&select=club_id`);
  return (r || []).map((m: any) => m.club_id);
}
export async function ranking(id: string): Promise<Rank[]> {
  return (await api(`members?club_id=eq.${id}&select=user_id,name,km&order=km.desc&limit=200`)) || [];
}
export async function createClub(name: string, descr: string, who: string, km: number): Promise<Club> {
  const r = await api('clubs', 'POST', { name: name.trim(), descr: descr.trim() }, 'return=representation');
  const c = r[0];
  await join(c.id, who, km);
  return { id: c.id, name: c.name, descr: c.descr, owner: c.owner, members: 1 };
}
export const join = (id: string, who: string, km: number) => api('members', 'POST', { club_id: id, name: who, km: Math.round(km * 10) / 10 }, 'resolution=merge-duplicates');
export async function leave(id: string) { const uid = await myId(); await api(`members?club_id=eq.${id}&user_id=eq.${uid}`, 'DELETE'); }
export async function syncKm(id: string, who: string, km: number) { const uid = await myId(); await api(`members?club_id=eq.${id}&user_id=eq.${uid}`, 'PATCH', { km: Math.round(km * 10) / 10, name: who }); }

export const setClubPhoto = (id: string, photo: string | null) => api(`clubs?id=eq.${id}`, 'PATCH', { photo });
export async function listMsgs(id: string): Promise<Msg[]> {
  const r = await api(`messages?club_id=eq.${id}&select=id,user_id,name,text,created_at&order=id.desc&limit=60`);
  return (r || []).reverse();
}
export const sendMsg = (id: string, who: string, text: string) => api('messages', 'POST', { club_id: id, name: who, text: text.trim().slice(0, 500) });
