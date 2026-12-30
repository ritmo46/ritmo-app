// Guiado por voz sobre una ruta: calcula los giros y avisa según la posición.
export type LL = { latitude: number; longitude: number };
const R = 6371000, rad = (x: number) => (x * Math.PI) / 180;
type P = { x: number; y: number };
export type Turn = { i: number; at: number; dir: 'izquierda' | 'derecha'; deg: number };
export type Guide = { o: LL; pts: P[]; cum: number[]; total: number; turns: Turn[] };

const proj = (o: LL, p: LL): P => ({ x: rad(p.longitude - o.longitude) * R * Math.cos(rad(o.latitude)), y: rad(p.latitude - o.latitude) * R });
function dseg(p: P, a: P, b: P) {
  const dx = b.x - a.x, dy = b.y - a.y, l2 = dx * dx + dy * dy;
  const t = l2 ? Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / l2)) : 0;
  return { t, d: Math.hypot(p.x - (a.x + t * dx), p.y - (a.y + t * dy)) };
}
function rdp(pts: P[], eps: number): P[] {
  if (pts.length < 3) return pts;
  let mx = 0, mi = 0;
  for (let i = 1; i < pts.length - 1; i++) { const d = dseg(pts[i], pts[0], pts[pts.length - 1]).d; if (d > mx) { mx = d; mi = i; } }
  if (mx <= eps) return [pts[0], pts[pts.length - 1]];
  return [...rdp(pts.slice(0, mi + 1), eps).slice(0, -1), ...rdp(pts.slice(mi), eps)];
}
export function buildGuide(route: LL[]): Guide | null {
  if (!route || route.length < 2) return null;
  const o = route[0];
  const pts = rdp(route.map((p) => proj(o, p)), 10).filter((p, i, a) => i === 0 || Math.hypot(p.x - a[i - 1].x, p.y - a[i - 1].y) > 3);
  if (pts.length < 2) return null;
  const cum = [0]; for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y));
  const turns: Turn[] = [];
  for (let i = 1; i < pts.length - 1; i++) {
    const a = { x: pts[i].x - pts[i - 1].x, y: pts[i].y - pts[i - 1].y }, b = { x: pts[i + 1].x - pts[i].x, y: pts[i + 1].y - pts[i].y };
    const ang = (Math.atan2(a.x * b.y - a.y * b.x, a.x * b.x + a.y * b.y) * 180) / Math.PI;
    if (Math.abs(ang) >= 30) turns.push({ i, at: cum[i], dir: ang > 0 ? 'izquierda' : 'derecha', deg: Math.abs(ang) });
  }
  return { o, pts, cum, total: cum[cum.length - 1], turns };
}
// Dónde estoy sobre la ruta: tramo, metros recorridos y distancia a la línea. `from` evita saltar atrás en rutas que se cruzan.
export function locate(g: Guide, p: LL, from: number) {
  const q = proj(g.o, p); const lo = from < 0 ? 0 : Math.max(0, from - 1), hi = from < 0 ? g.pts.length - 2 : Math.min(g.pts.length - 2, from + 8);
  let best = { seg: lo, along: 0, cross: Infinity };
  for (let k = lo; k <= hi; k++) {
    const r = dseg(q, g.pts[k], g.pts[k + 1]);
    if (r.d < best.cross) best = { seg: k, along: g.cum[k] + r.t * (g.cum[k + 1] - g.cum[k]), cross: r.d };
  }
  return best;
}
export const phrase = (t: Turn) => (t.deg < 60 ? `gira ligeramente a la ${t.dir}` : t.deg > 130 ? `giro cerrado a la ${t.dir}` : `gira a la ${t.dir}`);
export const meters = (d: number) => (d >= 1000 ? `${(d / 1000).toFixed(1).replace('.', ',')} kilómetros` : `${Math.max(10, Math.round(d / 10) * 10)} metros`);

export type GState = { seg: number; said: Set<string>; off: number; lastOff: number; started: boolean };
export const newState = (): GState => ({ seg: -1, said: new Set(), off: 0, lastOff: 0, started: false });
// Devuelve la frase que hay que decir ahora (o '').
export function step(g: Guide, st: GState, p: LL, name: string, now = Date.now()): string {
  const L = locate(g, p, st.seg); st.seg = L.seg;
  if (L.cross > 40) {
    st.off++;
    if (st.off >= 2 && now - st.lastOff > 30000) { st.lastOff = now; return 'Te has salido de la ruta. Vuelve hacia la línea azul del mapa.'; }
    return '';
  }
  st.off = 0;
  const rem = g.total - L.along;
  if (rem < 25 && !st.said.has('end')) { st.said.add('end'); return 'Has llegado al final de la ruta. Buen trabajo.'; }
  const nx = g.turns.find((t) => t.at > L.along + 3);
  if (!st.started) {
    st.started = true;
    const d = (nx ? nx.at : g.total) - L.along;
    return `Sigues la ruta ${name}. ${nx ? `Sigue recto ${meters(d)} y luego ${phrase(nx)}.` : `Sigue recto ${meters(d)} hasta el final.`}`;
  }
  if (!nx) return '';
  const d = nx.at - L.along;
  if (d <= 40 && !st.said.has('n' + nx.i)) { st.said.add('n' + nx.i); st.said.add('f' + nx.i); return `Ahora, ${phrase(nx)}.`; }
  if (d <= 150 && d > 40 && !st.said.has('f' + nx.i)) { st.said.add('f' + nx.i); return `En ${meters(d)}, ${phrase(nx)}.`; }
  return '';
}
