// Compartir una carrera: imagen (en la web, dibujada en un canvas) o texto (en la app).
import { Platform, Share } from 'react-native';

export type Run = { title: string; when?: string; km: number | string; time?: string; pace?: string; kind?: string; route?: { latitude: number; longitude: number }[] };

export const runText = (a: Run) => `🏃 ${a.title}: ${String(a.km).replace('.', ',')} km${a.time ? ' en ' + a.time : ''}${a.pace ? ' (' + a.pace + ')' : ''}. Hecho con Ritmo.`;

function card(a: Run, accent: string): Promise<Blob | null> {
  return new Promise((done) => {
    try {
      const W = 1080, Hh = 1350, c = document.createElement('canvas'); c.width = W; c.height = Hh;
      const g = c.getContext('2d')!;
      g.fillStyle = '#0A0A0A'; g.fillRect(0, 0, W, Hh);
      g.fillStyle = accent; g.fillRect(0, 0, W, 14);
      const F = 'Inter, "Segoe UI", Arial, sans-serif';
      g.fillStyle = '#9CA3AF'; g.font = `600 34px ${F}`; g.fillText(`${a.when || ''}`.toUpperCase(), 70, 120);
      g.fillStyle = '#FFFFFF'; g.font = `800 64px ${F}`; g.fillText(a.title.slice(0, 26), 70, 195);
      // ruta
      const bx = 70, by = 250, bw = W - 140, bh = 540;
      g.fillStyle = '#161616'; g.beginPath(); g.roundRect(bx, by, bw, bh, 36); g.fill();
      const r = a.route && a.route.length > 1 ? a.route : null;
      if (r) {
        const la = r.map((p) => p.latitude), lo = r.map((p) => p.longitude);
        const minLa = Math.min(...la), maxLa = Math.max(...la), minLo = Math.min(...lo), maxLo = Math.max(...lo);
        const k = Math.cos((((minLa + maxLa) / 2) * Math.PI) / 180);
        const dx = Math.max((maxLo - minLo) * k, 1e-6), dy = Math.max(maxLa - minLa, 1e-6), pad = 70;
        const sc = Math.min((bw - pad * 2) / dx, (bh - pad * 2) / dy);
        const ox = bx + (bw - dx * sc) / 2, oy = by + (bh - dy * sc) / 2;
        const P = (p: { latitude: number; longitude: number }) => ({ x: ox + (p.longitude - minLo) * k * sc, y: oy + (maxLa - p.latitude) * sc });
        const line = () => { g.beginPath(); r.forEach((p, i) => { const q = P(p); i ? g.lineTo(q.x, q.y) : g.moveTo(q.x, q.y); }); };
        g.lineJoin = 'round'; g.lineCap = 'round';
        g.strokeStyle = '#000000'; g.lineWidth = 22; g.globalAlpha = 0.6; line(); g.stroke(); g.globalAlpha = 1;
        g.strokeStyle = accent; g.lineWidth = 12; line(); g.stroke();
        const s0 = P(r[0]), s1 = P(r[r.length - 1]);
        g.fillStyle = '#16A34A'; g.beginPath(); g.arc(s0.x, s0.y, 17, 0, 7); g.fill();
        g.fillStyle = '#fff'; g.beginPath(); g.arc(s1.x, s1.y, 17, 0, 7); g.fill();
        g.fillStyle = accent; g.beginPath(); g.arc(s1.x, s1.y, 10, 0, 7); g.fill();
      } else { g.fillStyle = '#6B7280'; g.font = `600 36px ${F}`; g.textAlign = 'center'; g.fillText('Sin recorrido GPS', W / 2, by + bh / 2); g.textAlign = 'left'; }
      // datos
      const stat = (x: number, label: string, val: string) => { g.fillStyle = '#9CA3AF'; g.font = `600 30px ${F}`; g.fillText(label.toUpperCase(), x, 1110); g.fillStyle = '#FFFFFF'; g.font = `800 66px ${F}`; g.fillText(val, x, 1182); };
      const kmTxt = String(a.km).replace('.', ',');
      g.fillStyle = '#FFFFFF'; g.font = `800 170px ${F}`; g.fillText(kmTxt, 70, 1015);
      const kw = g.measureText(kmTxt).width;
      g.fillStyle = accent; g.font = `700 56px ${F}`; g.fillText('km', 70 + kw + 18, 1015);
      stat(70, 'Tiempo', a.time || '--'); stat(520, a.kind === 'run' || !a.kind ? 'Ritmo' : 'Velocidad', (a.pace || '--').replace(' /km', ' /km'));
      g.fillStyle = accent; g.font = `800 56px ${F}`; g.fillText('RITMO', 70, 1285);
      g.fillStyle = '#6B7280'; g.font = `500 28px ${F}`; g.fillText('ritmo46.github.io/ritmo-app', 70, 1325);
      c.toBlob((b) => done(b), 'image/png');
    } catch { done(null); }
  });
}

// Devuelve un texto con lo que ha pasado (para enseñarlo al usuario).
export async function shareImage(a: Run, accent: string): Promise<string> {
  if (Platform.OS !== 'web') { await Share.share({ message: runText(a) }); return 'Compartido.'; }
  const blob = await card(a, accent);
  if (!blob) { await Share.share({ message: runText(a) }); return 'No se pudo crear la imagen; se compartió el texto.'; }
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
