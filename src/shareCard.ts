// Compartir una carrera estilo Strava: tarjeta en imagen (en la web, dibujada en un canvas) o texto (en la app).
import { Platform, Share } from 'react-native';

export type Run = { title: string; when?: string; km: number | string; time?: string; pace?: string; kind?: string; route?: { latitude: number; longitude: number }[] };
export type Style = 'mapa' | 'historia' | 'datos';

export const runText = (a: Run) => `🏃 ${a.title}: ${String(a.km).replace('.', ',')} km${a.time ? ' en ' + a.time : ''}${a.pace ? ' (' + a.pace + ')' : ''}. Hecho con Ritmo.`;

const F = 'Inter, "Segoe UI", Arial, sans-serif';
const mer = (lat: number, lon: number, z: number) => { const n = 256 * 2 ** z, s = Math.sin((lat * Math.PI) / 180); return { x: ((lon + 180) / 360) * n, y: (0.5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI)) * n }; };
const loadImg = (u: string) => new Promise<HTMLImageElement | null>((res) => { const i = new Image(); i.crossOrigin = 'anonymous'; const t = setTimeout(() => res(null), 6000); i.onload = () => { clearTimeout(t); res(i); }; i.onerror = () => { clearTimeout(t); res(null); }; i.src = u; });

type Rect = { x: number; y: number; w: number; h: number };
async function drawMap(g: CanvasRenderingContext2D, r: { latitude: number; longitude: number }[] | null, rc: Rect, accent: string, tiles: boolean, round: number, lineW: number) {
  g.save(); g.beginPath(); (g as any).roundRect(rc.x, rc.y, rc.w, rc.h, round); g.clip();
  g.fillStyle = '#161616'; g.fillRect(rc.x, rc.y, rc.w, rc.h);
  if (!r || r.length < 2) { g.fillStyle = '#6B7280'; g.font = `600 36px ${F}`; g.textAlign = 'center'; g.fillText('Sin recorrido GPS', rc.x + rc.w / 2, rc.y + rc.h / 2); g.textAlign = 'left'; g.restore(); return; }
  const la = r.map((p) => p.latitude), lo = r.map((p) => p.longitude);
  const minLa = Math.min(...la), maxLa = Math.max(...la), minLo = Math.min(...lo), maxLo = Math.max(...lo), cLa = (minLa + maxLa) / 2, cLo = (minLo + maxLo) / 2, pad = Math.min(rc.w, rc.h) * 0.14;
  let z = 18; for (; z > 3; z -= 0.1) { const a = mer(maxLa, minLo, z), b = mer(minLa, maxLo, z); if (b.x - a.x <= rc.w - 2 * pad && b.y - a.y <= rc.h - 2 * pad) break; }
  const c = mer(cLa, cLo, z), ox = rc.x + rc.w / 2, oy = rc.y + rc.h / 2;
  const P = (p: { latitude: number; longitude: number }) => { const q = mer(p.latitude, p.longitude, z); return { x: ox + q.x - c.x, y: oy + q.y - c.y }; };
  if (tiles) {
    const zi = Math.min(19, Math.floor(z)), sc = 2 ** (z - zi), ci = mer(cLa, cLo, zi), n = 2 ** zi;
    const x0 = Math.floor((ci.x - rc.w / 2 / sc) / 256), x1 = Math.floor((ci.x + rc.w / 2 / sc) / 256), y0 = Math.floor((ci.y - rc.h / 2 / sc) / 256), y1 = Math.floor((ci.y + rc.h / 2 / sc) / 256);
    const jobs: Promise<void>[] = [];
    if ((x1 - x0 + 1) * (y1 - y0 + 1) <= 60) for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) {
      if (ty < 0 || ty >= n) continue;
      const u = `https://tile.openstreetmap.org/${zi}/${((tx % n) + n) % n}/${ty}.png`;
      jobs.push(loadImg(u).then((im) => { if (im) { (g as any).filter = 'grayscale(1) brightness(0.62) contrast(1.15)'; g.drawImage(im, ox + (tx * 256 - ci.x) * sc, oy + (ty * 256 - ci.y) * sc, 256 * sc + 0.6, 256 * sc + 0.6); (g as any).filter = 'none'; } }));
    }
    await Promise.all(jobs);
  }
  const line = () => { g.beginPath(); r.forEach((p, i) => { const q = P(p); i ? g.lineTo(q.x, q.y) : g.moveTo(q.x, q.y); }); };
  g.lineJoin = 'round'; g.lineCap = 'round';
  g.strokeStyle = '#000000'; g.globalAlpha = 0.55; g.lineWidth = lineW + 10; line(); g.stroke(); g.globalAlpha = 1;
  g.strokeStyle = accent; g.lineWidth = lineW; line(); g.stroke();
  const s0 = P(r[0]), s1 = P(r[r.length - 1]), d = lineW * 1.5;
  g.fillStyle = '#16A34A'; g.beginPath(); g.arc(s0.x, s0.y, d, 0, 7); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 5; g.stroke();
  g.fillStyle = accent; g.beginPath(); g.arc(s1.x, s1.y, d, 0, 7); g.fill(); g.stroke();
  g.restore();
}

function stats(g: CanvasRenderingContext2D, a: Run, accent: string, x: number, kmY: number, rowY: number, big: number, shadow: boolean) {
  const km = String(a.km).replace('.', ',');
  if (shadow) { g.shadowColor = 'rgba(0,0,0,.75)'; g.shadowBlur = 18; }
  g.fillStyle = '#FFFFFF'; g.font = `800 ${big}px ${F}`; g.fillText(km, x, kmY);
  const kw = g.measureText(km).width; g.fillStyle = accent; g.font = `700 ${Math.round(big / 3)}px ${F}`; g.fillText('km', x + kw + 18, kmY);
  const one = (xx: number, label: string, val: string) => { g.fillStyle = '#C4C8CF'; g.font = `600 30px ${F}`; g.fillText(label.toUpperCase(), xx, rowY); g.fillStyle = '#FFFFFF'; g.font = `800 66px ${F}`; g.fillText(val, xx, rowY + 72); };
  one(x, 'Tiempo', a.time || '--'); one(x + 450, !a.kind || a.kind === 'run' ? 'Ritmo' : 'Velocidad', a.pace || '--');
  g.shadowBlur = 0; g.shadowColor = 'transparent';
}

async function draw(a: Run, accent: string, style: Style, tiles: boolean): Promise<Blob | null> {
  const W = 1080, Hh = style === 'historia' ? 1920 : 1350, c = document.createElement('canvas'); c.width = W; c.height = Hh;
  const g = c.getContext('2d')!;
  const r = a.route && a.route.length > 1 ? a.route : null;
  if (style === 'mapa') {
    g.fillStyle = '#0A0A0A'; g.fillRect(0, 0, W, Hh); g.fillStyle = accent; g.fillRect(0, 0, W, 14);
    g.fillStyle = '#9CA3AF'; g.font = `600 34px ${F}`; g.fillText(`${a.when || ''}`.toUpperCase(), 70, 120);
    g.fillStyle = '#FFFFFF'; g.font = `800 64px ${F}`; g.fillText(a.title.slice(0, 26), 70, 195);
    await drawMap(g, r, { x: 70, y: 250, w: W - 140, h: 560 }, accent, tiles, 36, 12);
    stats(g, a, accent, 70, 1010, 1100, 170, false);
    g.fillStyle = accent; g.font = `800 56px ${F}`; g.fillText('RITMO', 70, 1285); g.fillStyle = '#6B7280'; g.font = `500 28px ${F}`; g.fillText('ritmo46.github.io/ritmo-app', 70, 1325);
  } else if (style === 'historia') {
    g.fillStyle = '#0A0A0A'; g.fillRect(0, 0, W, Hh);
    await drawMap(g, r, { x: 0, y: 0, w: W, h: Hh - 520 }, accent, tiles, 0, 16);
    const gr = g.createLinearGradient(0, Hh - 900, 0, Hh); gr.addColorStop(0, 'rgba(10,10,10,0)'); gr.addColorStop(0.45, 'rgba(10,10,10,.92)'); gr.addColorStop(1, '#0A0A0A'); g.fillStyle = gr; g.fillRect(0, Hh - 900, W, 900);
    g.fillStyle = '#C4C8CF'; g.font = `600 36px ${F}`; g.fillText(`${a.when || ''}`.toUpperCase(), 70, Hh - 600); g.fillStyle = '#FFFFFF'; g.font = `800 64px ${F}`; g.fillText(a.title.slice(0, 26), 70, Hh - 525);
    stats(g, a, accent, 70, Hh - 330, Hh - 250, 190, false);
    g.fillStyle = accent; g.font = `800 56px ${F}`; g.fillText('RITMO', 70, Hh - 70);
  } else {
    // Solo datos, con fondo transparente para ponerlo encima de una foto.
    stats(g, a, accent, 70, 1010, 1100, 190, true);
    g.shadowColor = 'rgba(0,0,0,.75)'; g.shadowBlur = 14; g.fillStyle = accent; g.font = `800 56px ${F}`; g.fillText('RITMO', 70, 1285);
  }
  return new Promise((res) => { try { c.toBlob((b) => res(b), 'image/png'); } catch { res(null); } });
}

// Crea la imagen. Si los mapas reales no se pueden cargar, se dibuja la ruta sobre fondo liso.
export async function renderCard(a: Run, accent: string, style: Style): Promise<Blob | null> {
  if (Platform.OS !== 'web') return null;
  try { const b = await draw(a, accent, style, style !== 'datos'); if (b) return b; } catch {}
  try { return await draw(a, accent, style, false); } catch { return null; }
}

export async function shareBlob(a: Run, blob: Blob): Promise<string> {
  const file = new File([blob], 'carrera-ritmo.png', { type: 'image/png' });
  const nav: any = navigator;
  if (nav.canShare && nav.canShare({ files: [file] })) { try { await nav.share({ files: [file], text: runText(a) }); return 'Compartido.'; } catch { return ''; } }
  const u = URL.createObjectURL(blob); const l = document.createElement('a'); l.href = u; l.download = 'carrera-ritmo.png'; document.body.appendChild(l); l.click(); l.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000);
  return 'Imagen descargada en tu dispositivo.';
}
export async function shareText(a: Run): Promise<string> {
  const nav: any = Platform.OS === 'web' ? navigator : null;
  if (nav?.share) { try { await nav.share({ text: runText(a) }); return ''; } catch { return ''; } }
  if (nav?.clipboard) { await nav.clipboard.writeText(runText(a)); return 'Resumen copiado.'; }
  await Share.share({ message: runText(a) }); return '';
}
