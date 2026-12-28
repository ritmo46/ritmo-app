import { Pt } from './RealMap';

const rad = (x: number) => (x * Math.PI) / 180;
export const dist = (a: Pt, b: Pt) => {
  const R = 6371000, dLa = rad(b.latitude - a.latitude), dLo = rad(b.longitude - a.longitude);
  const q = Math.sin(dLa / 2) ** 2 + Math.cos(rad(a.latitude)) * Math.cos(rad(b.latitude)) * Math.sin(dLo / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(q));
};
export type Stop = { latitude: number; longitude: number; secs: number; at: number };
export type MotoStats = {
  maxKmh: number; avgKmh: number; movingKmh: number; km: number; secs: number; movingSecs: number; stoppedSecs: number;
  stops: Stop[]; fastest: { from: number; to: number; kmh: number }[]; longestRun: number; maxAt?: Pt;
};
// Calcula las estadísticas de una salida con los puntos GPS guardados (con hora `t` y velocidad `sp` en m/s).
export function motoStats(route: Pt[], totalSecs: number): MotoStats {
  const r = route.filter((p) => p.t);
  let km = 0, movingSecs = 0, movingM = 0, maxMs = 0, maxAt: Pt | undefined, curRun = 0, longestRun = 0;
  const cum: number[] = [0]; const stops: Stop[] = []; let stopStart = -1, stopEnd = -1;
  const flush = () => { if (stopStart >= 0) { const secs = (r[stopEnd].t! - r[stopStart].t!) / 1000; if (secs >= 20) stops.push({ latitude: r[stopStart].latitude, longitude: r[stopStart].longitude, secs: Math.round(secs), at: r[stopStart].t! }); } stopStart = -1; };
  for (let i = 1; i < r.length; i++) {
    const d = dist(r[i - 1], r[i]), dt = Math.max(0.001, (r[i].t! - r[i - 1].t!) / 1000);
    const sp = r[i].sp != null && r[i].sp! >= 0 ? r[i].sp! : d / dt;
    // El GPS no envía puntos si estás quieto: un hueco largo casi sin avance también es una parada.
    const stopped = sp <= 0.8 || (dt >= 20 && d / dt < 2.5);
    km += d / 1000; cum.push(km);
    if (stopped) { if (stopStart < 0) stopStart = i - 1; stopEnd = i; curRun = 0; continue; }
    flush();
    if (dt < 60) { movingSecs += dt; movingM += d; curRun += d; longestRun = Math.max(longestRun, curRun); } else curRun = 0;
    if (sp < 300 / 3.6 && sp > maxMs) { maxMs = sp; maxAt = r[i]; }
  }
  flush();
  // Tramos de 1 km: velocidad media de cada kilómetro, ordenados del más rápido al más lento.
  const seg: { from: number; to: number; kmh: number }[] = [];
  for (let k = 0; k + 1 <= km; k++) {
    const i0 = cum.findIndex((c) => c >= k), i1 = cum.findIndex((c) => c >= k + 1);
    if (i0 < 0 || i1 < 0) break; const s = (r[i1].t! - r[i0].t!) / 1000; if (s > 0) seg.push({ from: k, to: k + 1, kmh: 3600 / s });
  }
  seg.sort((a, b) => b.kmh - a.kmh);
  const secs = totalSecs || (r.length > 1 ? (r[r.length - 1].t! - r[0].t!) / 1000 : 0);
  return {
    maxKmh: maxMs * 3.6, avgKmh: secs > 0 ? km / (secs / 3600) : 0, movingKmh: movingSecs > 0 ? movingM / 1000 / (movingSecs / 3600) : 0,
    km, secs, movingSecs, stoppedSecs: Math.max(0, secs - movingSecs), stops, fastest: seg.slice(0, 3), longestRun: longestRun / 1000, maxAt,
  };
}
