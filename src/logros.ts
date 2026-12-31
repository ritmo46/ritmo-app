// Récords e insignias calculados solo con tus actividades reales.
import { Act, fmtKm, fmtPace, fmtTime, secsOf } from './stats';
import { RANGOS, kmOf, rankOf } from './rangos';

const DAY = 86400000;
const dayKey = (ts: number) => { const d = new Date(ts); return Math.floor(new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime() / DAY + 0.5); };
const moves = (acts: Act[]) => acts.filter((a) => a.kind !== 'moto' && a.km >= 0.3);
const runs = (acts: Act[]) => acts.filter((a) => a.kind === 'run' && a.km >= 0.5 && secsOf(a) > 0);

export function bestStreak(acts: Act[]) {
  const days = [...new Set(moves(acts).filter((a) => a.ts).map((a) => dayKey(a.ts!)))].sort((x, y) => x - y);
  let best = 0, cur = 0;
  days.forEach((d, i) => { cur = i && d === days[i - 1] + 1 ? cur + 1 : 1; best = Math.max(best, cur); });
  return best;
}

export type Badge = { id: string; icon: string; name: string; desc: string; done: boolean; pct: number; label: string };
export function badges(acts: Act[]): Badge[] {
  const m = moves(acts), r = runs(acts);
  const total = m.reduce((x, a) => x + a.km, 0), n = m.length, long = m.reduce((b, a) => Math.max(b, a.km), 0), streak = bestStreak(acts), motoKm = acts.filter((a) => a.kind === 'moto').reduce((x, a) => x + a.km, 0);
  const mk = (id: string, icon: string, name: string, desc: string, val: number, goal: number, unit: string): Badge => ({ id, icon, name, desc, done: val >= goal, pct: Math.min(1, val / goal), label: val >= goal ? '¡Conseguido!' : `${unit === 'km' ? fmtKm(val) : Math.floor(val)} de ${goal} ${unit}` });
  return [
    mk('first', '👟', 'Primer paso', 'Registra tu primera actividad', n, 1, 'actividad'),
    mk('n10', '🔟', 'Constante', 'Registra 10 actividades', n, 10, 'actividades'),
    mk('n50', '🔥', 'Imparable', 'Registra 50 actividades', n, 50, 'actividades'),
    mk('k5', '🥉', 'Mi primer 5K', 'Corre 5 km o más de una vez', r.reduce((b, a) => Math.max(b, a.km), 0), 5, 'km'),
    mk('k10', '🥈', 'Diez de diez', 'Corre 10 km o más de una vez', r.reduce((b, a) => Math.max(b, a.km), 0), 10, 'km'),
    mk('k21', '🥇', 'Media maratón', 'Corre 21,1 km o más de una vez', r.reduce((b, a) => Math.max(b, a.km), 0), 21.1, 'km'),
    mk('t50', '🌍', '50 km en total', 'Suma 50 km en tus actividades', total, 50, 'km'),
    mk('t100', '🚀', '100 km en total', 'Suma 100 km en tus actividades', total, 100, 'km'),
    mk('t500', '🏔️', '500 km en total', 'Suma 500 km en tus actividades', total, 500, 'km'),
    mk('t1000', '👑', '1000 km en total', 'Suma 1000 km en tus actividades', total, 1000, 'km'),
    mk('n100', '', 'Centenario', 'Registra 100 actividades', n, 100, 'actividades'),
    mk('n250', '', 'De otra liga', 'Registra 250 actividades', n, 250, 'actividades'),
    mk('k42', '', 'Maratón', 'Recorre 42,2 km en una sola salida', long, 42.2, 'km'),
    mk('t2500', '', 'Vuelta al mundo', 'Suma 2500 km en tus actividades', total, 2500, 'km'),
    mk('t5000', '', 'Leyenda', 'Suma 5000 km en tus actividades', total, 5000, 'km'),
    mk('s14', '', 'Dos semanas seguidas', 'Sal 14 días seguidos', streak, 14, 'días'),
    mk('s30', '', 'Un mes sin parar', 'Sal 30 días seguidos', streak, 30, 'días'),
    mk('m1000', '', 'Rey del asfalto', 'Suma 1000 km en moto', motoKm, 1000, 'km'),
    mk('s3', '📅', 'Racha de 3 días', 'Sal 3 días seguidos', streak, 3, 'días'),
    mk('s7', '⚡', 'Semana perfecta', 'Sal 7 días seguidos', streak, 7, 'días'),
  ];
}

const dateOf = (a: Act) => a.when.replace(/^Hoy, .*/, 'Hoy');
export function personalBests(acts: Act[]) {
  const r = runs(acts); const out: { n: string; v: string; d: string }[] = [];
  if (!r.length) return out;
  const long = r.reduce((b, a) => (a.km > b.km ? a : b)); out.push({ n: 'Salida más larga', v: fmtKm(long.km) + ' km', d: dateOf(long) });
  const time = r.reduce((b, a) => (secsOf(a) > secsOf(b) ? a : b)); out.push({ n: 'Más tiempo en marcha', v: fmtTime(secsOf(time)), d: dateOf(time) });
  [[1, '1 km o más'], [5, '5 km o más'], [10, '10 km o más'], [21.1, 'media maratón']].forEach(([min, lab]) => {
    const c = r.filter((a) => a.km >= (min as number)); if (!c.length) return;
    const f = c.reduce((b, a) => (secsOf(a) / a.km < secsOf(b) / b.km ? a : b));
    out.push({ n: `Mejor ritmo (${lab})`, v: fmtPace(secsOf(f), f.km).replace(' /km', '') + ' /km', d: dateOf(f) });
  });
  return out;
}

// Qué ha mejorado esta actividad respecto a las anteriores (solo las hechas antes que ella).
export function newRecords(all: Act[], a: Act): string[] {
  const before = all.filter((x) => x.id !== a.id && (x.ts || 0) < (a.ts || Date.now()));
  const out: string[] = [];
  const r0 = rankOf(kmOf(before, a.kind), a.kind), r1 = rankOf(kmOf([...before, a], a.kind), a.kind);
  if (r1.i > r0.i) out.push(`Nuevo rango en ${RANGOS[a.kind].n.toLowerCase()}: ${r1.name}`);
  if (a.kind === 'moto') return out;
  const prevRuns = runs(before);
  if (a.kind === 'run' && a.km >= 0.5 && secsOf(a) > 0 && prevRuns.length) {
    if (a.km > Math.max(...prevRuns.map((x) => x.km))) out.push(`Salida más larga: ${fmtKm(a.km)} km`);
    const pr: string[] = [];
    ([[1, '1 km o más'], [5, '5 km o más'], [10, '10 km o más']] as [number, string][]).forEach(([min, lab]) => {
      if (a.km < min) return; const c = prevRuns.filter((x) => x.km >= min); if (!c.length) return;
      const best = Math.min(...c.map((x) => secsOf(x) / x.km));
      if (secsOf(a) / a.km < best) pr.push(`Mejor ritmo (${lab}): ${fmtPace(secsOf(a), a.km).replace(' /km', '')} /km`);
    });
    if (pr.length) out.push(pr[pr.length - 1]);
  }
  const b0 = badges(before), b1 = badges([...before, a]);
  b1.forEach((b, i) => { if (b.done && !b0[i].done) out.push(`Insignia: ${b.name}`); });
  return out;
}
