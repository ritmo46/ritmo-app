// Copia de seguridad en la nube (Supabase). La cuenta anónima se convierte en una cuenta con email y contraseña.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { H, SB_URL, api, save, session } from './clubs';

const EMAIL = 'ritmo-sb-email';
const msgOf = async (r: Response) => { try { const j = await r.json(); return j.msg || j.message || j.error_description || ''; } catch { return ''; } };

export const savedEmail = async () => (await AsyncStorage.getItem(EMAIL)) || '';

// Convierte esta cuenta anónima en una cuenta con email: los clubes y la copia se quedan con ella.
export async function createAccount(email: string, password: string) {
  const s = await session();
  const r = await fetch(`${SB_URL}/auth/v1/user`, { method: 'PUT', headers: { ...H, Authorization: `Bearer ${s.access_token}` }, body: JSON.stringify({ email: email.trim(), password }) });
  if (!r.ok) throw new Error((await msgOf(r)) || `Error ${r.status}`);
  await AsyncStorage.setItem(EMAIL, email.trim());
}
export async function signIn(email: string, password: string) {
  const r = await fetch(`${SB_URL}/auth/v1/token?grant_type=password`, { method: 'POST', headers: H, body: JSON.stringify({ email: email.trim(), password }) });
  if (!r.ok) throw new Error((await msgOf(r)) || `Error ${r.status}`);
  await save(await r.json());
  await AsyncStorage.setItem(EMAIL, email.trim());
}
export async function signOut() { await AsyncStorage.multiRemove([EMAIL, 'ritmo-sb']); }

const LEAVE = ['loggedIn', 'photo', 'runPhotos']; // la foto es pesada: se queda en este dispositivo
export async function saveBackup(s: any) {
  const data: any = {}; Object.keys(s).forEach((k) => { if (!LEAVE.includes(k)) data[k] = s[k]; });
  await api('backups?on_conflict=user_id', 'POST', { data, updated_at: new Date().toISOString() }, 'resolution=merge-duplicates');
  await AsyncStorage.setItem('ritmo-sb-last', String(Date.now()));
}
export async function loadBackup(): Promise<{ data: any; updated_at: string } | null> {
  const r = await api('backups?select=data,updated_at&limit=1');
  return r && r[0] ? r[0] : null;
}
export const lastSaved = async () => Number((await AsyncStorage.getItem('ritmo-sb-last')) || 0);
