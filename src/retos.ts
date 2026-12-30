// Retos personales: se calculan siempre con tus actividades reales.
import { Act, secsOf, startOfWeek } from './stats';

const DAY = 86400000;
export type Sport = 'todo' | 'run' | 'bike';
export type Goal = { id: string; type: string; goal: number; period: 'semana' | 'mes' | 'año' | 'custom'; from?: number; to?: number; sport?: Sport; t: string; u?: string };

export const TIPOS: { k: string; l: string; u: string; hint: string }[] = [
  { k: 'km', l: 'Kilómetros', u: 'km', hint: 'Suma de distancia' },
  { k: 'salidas', l: 'Nº de salidas', u: 'salidas', hint: 'Cuántas veces sales' },
  { k: 'larga', l: 'Salida más larga', u: 'km', hint: 'Una sola salida de al menos esta distancia' },
  { k: 'tiempo', l: 'Tiempo en marcha', u: 'h', hint: 'Horas en movimiento' },
  { k: 'racha', l: 'Días seguidos', u: 'días', hint: 'Salir varios días seguidos' },
];
export const unitOf = (type: string) => TIPOS.find((x) => x.k === type)?.u || 'km';
export const PERIODOS: [Goal['period'], string][] = [['semana', 'Cada semana'], ['mes', 'Cada mes'], ['año', 'Cada año'], ['custom', 'Con fechas']];
export const SPORTS: [Sport, string][] = [['todo', 'Todo'], ['run', 'Correr'], ['bike', 'Bici']];

const dayN = (ts: number) => { const d = new Date(ts); return Math.round(new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime() / DAY); };
export function range(g: Goal, now = new Date(), off = 0): [number, number] {
  if (g.period === 'custom') return [g.from || 0, (g.to || 0) + DAY];
  if (g.period === 'semana') { const a = startOfWeek(now).getTime() + off * 7 * DAY; return [a, a + 7 * DAY]; }
  if (g.period === 'mes') return [new Date(now.getFullYear(), now.getMonth() + off, 1).getTime(), new Date(now.getFullYear(), now.getMonth() + off + 1, 1).getTime()];
  return [new Date(now.getFullYear() + off, 0, 1).getTime(), new Date(now.getFullYear() + off + 1, 0, 1).getTime()];
}
export function progressOf(acts: Act[], g: Goal, now = new Date(), off = 0) {
  const [a, b] = range(g, now, off);
  const l = acts.filter((x) => x.ts && x.ts >= a && x.ts < b && x.kind !== 'moto' && (g.sport === 'run' ? x.kind === 'run' : g.sport === 'bike' ? x.kind === 'bike' : true) && x.km >= 0.1);
  switch (g.type) {
    case 'salidas': return l.length;
    case 'larga': return l.reduce((m, x) => Math.max(m, x.km), 0);
    case 'tiempo': return l.reduce((t, x) => t + secsOf(x), 0) / 3600;
    case 'racha': { const d = [...new Set(l.map((x) => dayN(x.ts!)))].sort((x, y) => x - y); let best = 0, cur = 0; d.forEach((v, i) => { cur = i && v === d[i - 1] + 1 ? cur + 1 : 1; best = Math.max(best, cur); }); return best; }
    default: return l.reduce((t, x) => t + x.km, 0);
  }
}

export type Info = { done: number; pct: number; left: number; days: number; need: number; state: 'ok' | 'justo' | 'atrasado' | 'hecho' | 'fallado' | 'futuro'; started: boolean };
export function info(acts: Act[], g: Goal, now = new Date()): Info {
  const [a, b] = range(g, now); const done = progressOf(acts, g, now), pct = Math.min(100, (done / g.goal) * 100);
  const days = Math.max(0, Math.ceil((b - now.getTime()) / DAY)), total = Math.max(1, (b - a) / DAY), elapsed = Math.min(1, Math.max(0, (now.getTime() - a) / (b - a)));
  const left = Math.max(0, g.goal - done), need = days > 0 ? left / days : left;
  let state: Info['state'] = 'ok';
  if (done >= g.goal) state = 'hecho'; else if (now.getTime() >= b) state = 'fallado'; else if (now.getTime() < a) state = 'futuro';
  else if (g.type !== 'larga' && g.type !== 'racha') { const exp = elapsed * g.goal; state = done >= exp * 0.9 ? 'ok' : done >= exp * 0.6 ? 'justo' : 'atrasado'; }
  else state = elapsed < 0.7 ? 'ok' : 'justo';
  void total;
  return { done, pct, left, days, need, state, started: now.getTime() >= a };
}
// Últimos periodos (solo retos que se repiten): true si se cumplió.
export function history(acts: Act[], g: Goal, n = 6, now = new Date()) {
  if (g.period === 'custom') return [] as boolean[];
  return Array.from({ length: n }, (_, i) => progressOf(acts, g, now, -(n - i)) >= g.goal);
}

export const IDEAS: Omit<Goal, 'id'>[] = [
  { type: 'km', goal: 100, period: 'mes', sport: 'todo', t: '100 km este mes' },
  { type: 'salidas', goal: 3, period: 'semana', sport: 'todo', t: 'Salir 3 veces por semana' },
  { type: 'km', goal: 20, period: 'semana', sport: 'run', t: '20 km corriendo a la semana' },
  { type: 'larga', goal: 10, period: 'mes', sport: 'run', t: 'Una salida de 10 km' },
  { type: 'tiempo', goal: 5, period: 'mes', sport: 'todo', t: '5 horas en marcha al mes' },
  { type: 'racha', goal: 7, period: 'mes', sport: 'todo', t: 'Racha de 7 días' },
  { type: 'km', goal: 1000, period: 'año', sport: 'todo', t: '1000 km este año' },
];
export const periodLabel = (g: Goal) => (g.period === 'semana' ? 'Esta semana' : g.period === 'mes' ? 'Este mes' : g.period === 'año' ? 'Este año' : `${new Date(g.from || 0).toLocaleDateString('es-ES')} – ${new Date(g.to || 0).toLocaleDateString('es-ES')}`);
export const fmtVal = (v: number, type: string) => (type === 'salidas' || type === 'racha' ? String(Math.floor(v)) : (Math.round(v * 10) / 10).toString().replace('.', ','));
