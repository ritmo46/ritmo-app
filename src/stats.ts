import { postFeed } from './feed';
// Estadísticas calculadas con las actividades reales del usuario (s.uploads). Nada fijo.
export type Act = { id: string; t: string; d?: string; km: number; pace: string; time: string; secs?: number; ts?: number; when: string; kind: 'run' | 'bike' | 'moto'; route?: any[]; splits?: number[]; uploaded?: boolean; eff?: string; shoe?: string };
const p2 = (n: number) => String(n).padStart(2, '0');
export const fmtKm = (k: number) => k.toFixed(k >= 100 ? 0 : 1).replace('.', ',');
export const fmtTime = (s: number) => (s >= 3600 ? `${Math.floor(s / 3600)}:${p2(Math.floor((s % 3600) / 60))}:${p2(Math.round(s % 60))}` : `${p2(Math.floor(s / 60))}:${p2(Math.round(s % 60))}`);
export const fmtPace = (secs: number, km: number) => (km < 0.02 ? '--' : `${Math.floor(secs / km / 60)}:${p2(Math.round((secs / km) % 60))} /km`);
export const parseSecs = (t: string) => t.split(':').reverse().reduce((a, x, i) => a + (+x || 0) * 60 ** i, 0);
export const secsOf = (a: Act) => a.secs ?? parseSecs(a.time);
const DAY = 86400000;
export const startOfWeek = (d: Date) => { const x = new Date(d); x.setHours(0, 0, 0, 0); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return x; };
// Los resúmenes (semana, mes, año) cuentan todas las actividades: correr, bici y moto.
const withTs = (acts: Act[]) => (acts || []).map((a) => ({ ...a, ts: a.ts || Number(String(a.id || '').slice(1)) || 0 })).filter((a) => a.ts);
const sum = (acts: Act[]) => acts.reduce((t, a) => t + (a.km || 0), 0);
const inRange = (acts: Act[], a: number, b: number) => withTs(acts).filter((x) => x.ts! >= a && x.ts! < b);
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const delta = (cur: number, prev: number, what: string) => (prev <= 0 ? (cur > 0 ? 'Primer periodo con datos' : 'Sin datos todavía') : `${cur >= prev ? '+' : '−'}${Math.round((Math.abs(cur - prev) / prev) * 100)} % vs. ${what}`);

export function period(acts: Act[], p: 'Semana' | 'Mes' | 'Año', now = new Date()) {
  const n = (k: number) => ({ km: fmtKm(k) + ' km' });
  if (p === 'Semana') {
    const w0 = startOfWeek(now).getTime(); const cur = inRange(acts, w0, w0 + 7 * DAY), prev = inRange(acts, w0 - 7 * DAY, w0);
    const bars = ['L', 'M', 'X', 'J', 'V', 'S', 'D'].map((l, i) => [l, +sum(inRange(acts, w0 + i * DAY, w0 + (i + 1) * DAY)).toFixed(1)] as [string, number]);
    return { head: 'Esta semana', km: n(sum(cur)).km, delta: delta(sum(cur), sum(prev), 'anterior'), n: `${cur.length} ${cur.length === 1 ? 'salida' : 'salidas'}`, bars, cur: (now.getDay() + 6) % 7 };
  }
  if (p === 'Mes') {
    const m0 = new Date(now.getFullYear(), now.getMonth(), 1).getTime(), m1 = new Date(now.getFullYear(), now.getMonth() + 1, 1).getTime(), pm0 = new Date(now.getFullYear(), now.getMonth() - 1, 1).getTime();
    const cur = inRange(acts, m0, m1), prev = inRange(acts, pm0, m0); const last = Math.round((m1 - m0) / DAY);
    const cuts = [[1, 7], [8, 14], [15, 21], [22, last]];
    const bars = cuts.map(([a, b]) => [`${a}–${b}`, +sum(inRange(acts, m0 + (a - 1) * DAY, m0 + b * DAY)).toFixed(1)] as [string, number]);
    return { head: `${MESES[now.getMonth()][0].toUpperCase() + MESES[now.getMonth()].slice(1)}, hasta hoy`, km: n(sum(cur)).km, delta: delta(sum(cur), sum(prev), MESES[(now.getMonth() + 11) % 12]), n: `${cur.length} ${cur.length === 1 ? 'salida' : 'salidas'}`, bars, cur: cuts.findIndex(([a, b]) => now.getDate() >= a && now.getDate() <= b) };
  }
  const y0 = new Date(now.getFullYear(), 0, 1).getTime(), y1 = new Date(now.getFullYear() + 1, 0, 1).getTime(), py0 = new Date(now.getFullYear() - 1, 0, 1).getTime();
  const cur = inRange(acts, y0, y1), prev = inRange(acts, py0, y0);
  const bars = 'EFMAMJJASOND'.split('').map((l, i) => [l, Math.round(sum(inRange(acts, new Date(now.getFullYear(), i, 1).getTime(), new Date(now.getFullYear(), i + 1, 1).getTime())))] as [string, number]);
  return { head: `${now.getFullYear()}, hasta hoy`, km: n(sum(cur)).km, delta: delta(sum(cur), sum(prev), String(now.getFullYear() - 1)), n: `${cur.length} ${cur.length === 1 ? 'salida' : 'salidas'}`, bars, cur: now.getMonth() };
}
export function records(acts: Act[]) {
  const runs = acts.filter((a) => a.kind === 'run' && a.km >= 0.5 && secsOf(a) > 0);
  if (!runs.length) return [] as string[][];
  const dateOf = (a: Act) => a.when.replace(/^Hoy, .*/, 'Hoy');
  const long = runs.reduce((b, a) => (a.km > b.km ? a : b)); const fast = runs.reduce((b, a) => (secsOf(a) / a.km < secsOf(b) / b.km ? a : b)); const time = runs.reduce((b, a) => (secsOf(a) > secsOf(b) ? a : b));
  return [['Más larga', fmtKm(long.km) + ' km', dateOf(long)], ['Mejor ritmo', fmtPace(secsOf(fast), fast.km).replace(' /km', ''), dateOf(fast)], ['Más tiempo', fmtTime(secsOf(time)), dateOf(time)]];
}
// Resumen de la semana de Inicio: cuenta TODAS las actividades (correr, bici y moto).
const tsOf = (a: Act) => a.ts || Number(String(a.id || '').slice(1)) || 0;
export const weekKm = (acts: Act[], now = new Date()) => { const w0 = startOfWeek(now).getTime(); return [0, 1, 2, 3, 4, 5, 6].map((i) => +(acts || []).filter((x) => { const t = tsOf(x); return t >= w0 + i * DAY && t < w0 + (i + 1) * DAY; }).reduce((t, x) => t + (Number(x.km) || 0), 0).toFixed(1)); };
// Forma (CTL, 42 días) y fatiga (ATL, 7 días) a partir de los km de cada día. Devuelve las últimas `n` semanas.
export function load(acts: Act[], weeks = 10, now = new Date()) {
  const end = startOfWeek(now).getTime() + 7 * DAY; const start = end - weeks * 7 * DAY; let ctl = 0, atl = 0; const forma: number[] = [], fatiga: number[] = [];
  for (let d = start; d < end; d += DAY) { const km = sum(inRange(acts, d, d + DAY)); ctl += (km - ctl) / 42; atl += (km - atl) / 7; if ((d - start) / DAY % 7 === 6) { forma.push(+(ctl * 10).toFixed(1)); fatiga.push(+(atl * 10).toFixed(1)); } }
  return { forma, fatiga };
}
// Progreso de un reto propio en su periodo.
export function progress(acts: Act[], g: { type: string; goal: number; period: string }, now = new Date()) {
  const a = g.period === 'semana' ? startOfWeek(now).getTime() : new Date(now.getFullYear(), now.getMonth(), 1).getTime();
  const b = g.period === 'semana' ? a + 7 * DAY : new Date(now.getFullYear(), now.getMonth() + 1, 1).getTime();
  const l = inRange(acts, a, b);
  return g.type === 'km' ? sum(l) : g.type === 'salidas' ? l.length : l.reduce((m, x) => Math.max(m, x.km), 0);
}
export function daysLeft(period: string, now = new Date()) { return period === 'semana' ? 7 - ((now.getDay() + 6) % 7) : new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate() - now.getDate() + 1; }
// Guarda una actividad y suma los km a la zapatilla por defecto.
export function saveActivity(s: any, set: (p: any) => void, act: Act) {
  const shoes = (s.shoes || []).map((z: any) => (act.kind === 'run' && z.def && !z.retired ? { ...z, km: +((z.km || 0) + act.km).toFixed(2) } : z));
  set({ uploads: [{ ...act, shoe: shoes.find((z: any) => z.def)?.id }, ...s.uploads], shoes });
  // Comparte la actividad con tus clubes (si tu perfil no es privado y es reciente).
  if (!s.priv?.profile && (!act.ts || Date.now() - act.ts < 2 * 86400000)) postFeed({ kind: act.kind, t: act.t, km: act.km, time: act.time }, s.fullName || s.name || 'Corredor', !!(s as any).social);
}

// Cambia con qué zapatillas se hizo una actividad y mueve sus km de unas a otras.
export function changeShoe(s: any, set: (p: any) => void, actId: string, newId: string) {
  const act = (s.uploads || []).find((u: any) => u.id === actId); if (!act || act.shoe === newId) return;
  const shoes = (s.shoes || []).map((z: any) => (z.id === act.shoe ? { ...z, km: Math.max(0, +((z.km || 0) - act.km).toFixed(2)) } : z.id === newId ? { ...z, km: +((z.km || 0) + act.km).toFixed(2) } : z));
  set({ shoes, uploads: s.uploads.map((u: any) => (u.id === actId ? { ...u, shoe: newId } : u)) });
}

// Borra una actividad: la quita del historial, resta sus km a la zapatilla y quita sus fotos.
export function deleteActivity(s: any, set: (p: any) => void, a: any) {
  const old = (s.uploads || []).find((u: any) => u.id === a.id) || a;
  const shoes = (s.shoes || []).map((z: any) => (old.shoe && z.id === old.shoe && old.kind === 'run' ? { ...z, km: Math.max(0, +((z.km || 0) - (old.km || 0)).toFixed(2)) } : z));
  const photos = { ...(s.runPhotos || {}) }; delete photos[(old.t || a.title) + '|' + old.when];
  set({ uploads: (s.uploads || []).filter((u: any) => u.id !== a.id), shoes, runPhotos: photos });
}
