// Rangos por deporte según los kilómetros reales acumulados.
import type { Act } from './stats';

export type Deporte = 'run' | 'bike' | 'moto';
type Tier = [number, string, string]; // [km necesarios, nombre, icono]
export const RANGOS: Record<Deporte, { n: string; icon: string; tiers: Tier[] }> = {
  run: { n: 'Correr', icon: '🏃', tiers: [[0, 'Principiante', '🌱'], [25, 'Trotón', '👟'], [100, 'Corredor', '🏃'], [300, 'Fondista', '🔥'], [750, 'Maratoniano', '🏅'], [1500, 'Élite', '🥇'], [3000, 'Leyenda', '👑']] },
  bike: { n: 'Bici', icon: '🚴', tiers: [[0, 'Paseante', '🚲'], [100, 'Ciclista', '🚴'], [400, 'Rodador', '💨'], [1000, 'Escalador', '⛰️'], [2500, 'Gran fondo', '🏅'], [5000, 'Profesional', '🥇'], [10000, 'Leyenda', '👑']] },
  moto: { n: 'Moto', icon: '🏍️', tiers: [[0, 'Aprendiz', '🔰'], [200, 'Motero', '🏍️'], [800, 'Rutero', '🛣️'], [2000, 'Viajero', '🧭'], [5000, 'Piloto', '🏁'], [10000, 'Maestro', '🥇'], [20000, 'Leyenda', '👑']] },
};
export const kmOf = (acts: Act[], k: Deporte) => acts.filter((a) => a.kind === k).reduce((t, a) => t + (a.km || 0), 0);
export function rankOf(km: number, k: Deporte) {
  const T = RANGOS[k].tiers; let i = 0; T.forEach((t, j) => { if (km >= t[0]) i = j; });
  const next = T[i + 1]; const pct = next ? ((km - T[i][0]) / (next[0] - T[i][0])) * 100 : 100;
  return { i, name: T[i][1], icon: T[i][2], next: next ? { name: next[1], icon: next[2], at: next[0], left: next[0] - km } : null, pct: Math.max(0, Math.min(100, pct)) };
}
