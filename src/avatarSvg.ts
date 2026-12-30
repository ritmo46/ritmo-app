// Avatares realistas (dibujo vectorial plano con sombreado suave). Se generan como SVG para poder animarlos y reutilizarlos.
export type Look = {
  skin: string; accent: string; shirt: string;
  hair?: string; hairColor?: string; beard?: string; glasses?: boolean; head?: string; // head: 'gorra' | 'cinta' | 'nada'
  tier?: number; // rango (0-6): color del brazalete
  pose?: number; // 0 | 1: fotograma de la zancada / pedaleo
  motoColor?: string; helmet?: string; wheel?: number;
};

const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n)));
export function shade(hex: string, amt: number) { // amt -1..1
  const h = hex.replace('#', ''); const n = parseInt(h.length === 3 ? h.split('').map((c) => c + c).join('') : h, 16);
  const f = (v: number) => clamp(amt < 0 ? v * (1 + amt) : v + (255 - v) * amt);
  return '#' + [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => f(v).toString(16).padStart(2, '0')).join('');
}
const METAL = ['#C97B3A', '#C3CAD5', '#F0B41A', '#5FCBF7', '#A664F7', '#EA474C', '#FFC72E'];
const lerp = (a: number[], b: number[], t: number) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const seg = (p: number[], q: number[], w: number, c: string, extra = '') => `<line x1="${p[0]}" y1="${p[1]}" x2="${q[0]}" y2="${q[1]}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" ${extra}/>`;
const band = (p: number[], q: number[], t: number, w: number, c: string) => { // banda perpendicular al miembro
  const m = lerp(p, q, t), dx = q[0] - p[0], dy = q[1] - p[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
  return `<line x1="${(m[0] - nx * w).toFixed(2)}" y1="${(m[1] - ny * w).toFixed(2)}" x2="${(m[0] + nx * w).toFixed(2)}" y2="${(m[1] + ny * w).toFixed(2)}" stroke="${c}" stroke-width="1.5" stroke-linecap="round"/>`;
};

// ---------- cabeza (perfil mirando a la derecha) ----------
function head(L: Look, cx: number, cy: number, helmetColor?: string) {
  const skin = L.skin, dk = shade(skin, -0.2), hc = L.hairColor || '#2B1B12';
  const hair = L.hair || 'corto', beard = L.beard || 'no', hw = helmetColor ? 'casco' : (L.head || 'gorra');
  const hairBack = hw === 'casco' ? '' : hair === 'largo'
    ? `<path d="M${cx - 5.5} ${cy - 2} C${cx - 9} ${cy + 3} ${cx - 9.5} ${cy + 10} ${cx - 8} ${cy + 15} C${cx - 5} ${cy + 13} ${cx - 3} ${cy + 8} ${cx - 2.5} ${cy + 3} Z" fill="${hc}"/>`
    : hair === 'coleta' ? `<path d="M${cx - 5} ${cy - 3} C${cx - 10} ${cy - 3} ${cx - 12} ${cy + 3} ${cx - 10} ${cy + 9} C${cx - 8.6} ${cy + 5} ${cx - 7} ${cy + 1} ${cx - 4} ${cy - 0.5} Z" fill="${hc}"/><ellipse cx="${cx - 5.6}" cy="${cy - 2.4}" rx="1.2" ry="1.5" fill="${L.accent}"/>` : '';
  const hairTop = hw === 'casco' ? '' : hair === 'rapado' ? `<path d="M${cx - 5.6} ${cy - 1} C${cx - 6.5} ${cy - 6.5} ${cx - 1} ${cy - 8.2} ${cx + 3} ${cy - 7} C${cx + 5.6} ${cy - 6} ${cx + 6} ${cy - 4} ${cx + 6} ${cy - 3} C${cx + 3} ${cy - 5} ${cx - 2} ${cy - 5.4} ${cx - 4.6} ${cy - 2.5} Z" fill="${hc}" opacity=".35"/>`
    : hair === 'rizado' ? [[-4, -5], [-1.5, -7], [1.8, -7.2], [4.6, -5.4], [-5.6, -2.4], [-3, -4.6], [0.4, -5.4], [3.4, -4.2]].map((p) => `<circle cx="${cx + p[0]}" cy="${cy + p[1]}" r="2.3" fill="${hc}"/>`).join('')
    : `<path d="M${cx - 6.2} ${cy + 0.5} C${cx - 7.6} ${cy - 6.5} ${cx - 1} ${cy - 8.6} ${cx + 3.2} ${cy - 7.4} C${cx + 5.8} ${cy - 6.6} ${cx + 6.6} ${cy - 4} ${cx + 6.4} ${cy - 2.4} C${cx + 4} ${cy - 4.6} ${cx - 1} ${cy - 4.6} ${cx - 3.6} ${cy - 2.2} C${cx - 4.6} ${cy - 1} ${cx - 4.8} ${cy} ${cx - 5} ${cy + 3} Z" fill="${hc}"/>`;
  const beardSvg = beard === 'no' ? '' : `<path d="M${cx - 1} ${cy + 3.4} C${cx + 0.6} ${cy + ((beard === 'larga') ? 10.4 : 8.2)} ${cx + 5} ${cy + ((beard === 'larga') ? 9.6 : 7.6)} ${cx + 6} ${cy + 3.8} C${cx + 4.2} ${cy + 5.4} ${cx + 2.2} ${cy + 5.2} ${cx + 1.4} ${cy + 4} C${cx + 0.6} ${cy + 3.4} ${cx - 0.2} ${cy + 3.4} ${cx - 1} ${cy + 3.4} Z" fill="${hc}"/><path d="M${cx + 2.4} ${cy + 5.2} q1.6 -0.7 3.2 0" stroke="${hc}" stroke-width="1" fill="none"/>`;
  const glasses = L.glasses ? `<path d="M${cx + 0.6} ${cy - 1.8} h6.6 v2.6 c0 1.6 -1.2 2.4 -2.8 2.4 h-1.2 c-1.6 0 -2.6 -1 -2.6 -2.4 Z" fill="#101419"/><path d="M${cx + 1} ${cy - 1.4} h5.8" stroke="#fff" stroke-opacity=".35" stroke-width=".6"/><line x1="${cx + 0.6}" y1="${cy - 1.4}" x2="${cx - 4.4}" y2="${cy - 1}" stroke="#101419" stroke-width=".9" stroke-linecap="round"/>` : '';
  let wear = '';
  if (hw === 'gorra') wear = `<path d="M${cx - 6.6} ${cy - 0.8} C${cx - 7.2} ${cy - 8.6} ${cx - 0.5} ${cy - 10.4} ${cx + 3.8} ${cy - 8.6} C${cx + 6} ${cy - 7.6} ${cx + 6.8} ${cy - 5} ${cx + 6.6} ${cy - 3.6} L${cx - 6.6} ${cy - 3.2} Z" fill="${L.accent}"/><path d="M${cx + 5} ${cy - 5} C${cx + 9} ${cy - 5} ${cx + 12.4} ${cy - 3.6} ${cx + 13.2} ${cy - 2.4} C${cx + 9} ${cy - 2.2} ${cx + 6.6} ${cy - 2.6} ${cx + 5} ${cy - 3.2} Z" fill="${shade(L.accent, -0.25)}"/><path d="M${cx - 4} ${cy - 7.6} C${cx - 1} ${cy - 9} ${cx + 3} ${cy - 8.8} ${cx + 4.6} ${cy - 7.2}" stroke="#fff" stroke-opacity=".28" stroke-width=".8" fill="none"/>`;
  if (hw === 'cinta') wear = `<path d="M${cx - 6.3} ${cy - 3.4} C${cx - 2} ${cy - 5.6} ${cx + 3} ${cy - 5.4} ${cx + 6.5} ${cy - 3.4} L${cx + 6.5} ${cy - 1.2} C${cx + 3} ${cy - 3.2} ${cx - 2} ${cy - 3.4} ${cx - 6.3} ${cy - 1.2} Z" fill="${L.accent}"/>`;
  const helmet = helmetColor ? `<path d="M${cx - 7.2} ${cy + 3} C${cx - 8.6} ${cy - 7.4} ${cx - 1} ${cy - 11} ${cx + 4.6} ${cy - 8.6} C${cx + 8.4} ${cy - 7} ${cx + 9} ${cy - 2} ${cx + 8.6} ${cy + 1.6} L${cx + 7} ${cy + 4.6} C${cx + 3} ${cy + 5.6} ${cx - 3} ${cy + 5.6} ${cx - 7.2} ${cy + 3} Z" fill="${helmetColor}"/><path d="M${cx + 1.4} ${cy - 3.6} C${cx + 6} ${cy - 4.6} ${cx + 9} ${cy - 2.6} ${cx + 8.8} ${cy + 0.6} C${cx + 6} ${cy + 1} ${cx + 3} ${cy + 0.6} ${cx + 1.4} ${cy - 0.6} Z" fill="#14181D"/><path d="M${cx - 4} ${cy - 7.4} C${cx} ${cy - 9.6} ${cx + 4.4} ${cy - 8.6} ${cx + 5.4} ${cy - 7}" stroke="#fff" stroke-opacity=".45" stroke-width="1" fill="none"/>` : '';
  const face = helmetColor ? '' : `
    <path d="M${cx + 1.5} ${cy - 2.6} q2.2 -0.9 4.2 0.2" stroke="${shade(hc, -0.1)}" stroke-width=".9" stroke-linecap="round" fill="none"/>
    ${L.glasses ? '' : `<ellipse cx="${cx + 3.6}" cy="${cy - 0.2}" rx=".85" ry=".95" fill="#1A1210"/><circle cx="${cx + 3.9}" cy="${cy - 0.5}" r=".28" fill="#fff"/>`}
    <path d="M${cx + 6.2} ${cy + 0.6} q1.7 1.8 0.5 3.2 q-0.7 0.4 -1.6 0.2" fill="${skin}" stroke="${dk}" stroke-width=".35"/>
    <path d="M${cx + 2.6} ${cy + 5.2} q1.8 0.5 3.4 -0.2" stroke="#7A3B33" stroke-width=".7" stroke-linecap="round" fill="none"/>`;
  return `
    ${hairBack}
    <rect x="${cx - 2.6}" y="${cy + 4}" width="5.4" height="7" rx="2" fill="${dk}"/>
    <path d="M${cx - 6.2} ${cy - 1} C${cx - 6.4} ${cy - 6.4} ${cx - 1.6} ${cy - 8} ${cx + 2.4} ${cy - 7.4} C${cx + 6.4} ${cy - 6.8} ${cx + 7} ${cy - 2.4} ${cx + 6.8} ${cy + 0.4} C${cx + 7.6} ${cy + 1.2} ${cx + 7.4} ${cy + 3} ${cx + 6.4} ${cy + 3.4} C${cx + 6.2} ${cy + 6.2} ${cx + 3.6} ${cy + 7.6} ${cx + 0.4} ${cy + 7.2} C${cx - 3.8} ${cy + 6.6} ${cx - 6} ${cy + 3} ${cx - 6.2} ${cy - 1} Z" fill="${skin}"/>
    <path d="M${cx - 6.2} ${cy - 1} C${cx - 6} ${cy + 3} ${cx - 3.8} ${cy + 6.6} ${cx + 0.4} ${cy + 7.2} C${cx - 2} ${cy + 3} ${cx - 3} ${cy + 0} ${cx - 3.4} ${cy - 3} Z" fill="#000" opacity=".12"/>
    <ellipse cx="${cx - 1.8}" cy="${cy + 1.2}" rx="1.3" ry="1.9" fill="${dk}"/>
    ${face}${beardSvg}${hairTop}${glasses}${wear}${helmet}`;
}
export { head as _head };

const SHORTS = '#171B23';
const wrap = (vb: string, w: number, h: number, body: string) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" width="${w}" height="${h}">${body}</svg>`;

// ---------- corredor ----------
export function runnerSvg(L: Look): string {
  const skin = L.skin, dk = shade(skin, -0.22), sh = L.shirt, shDk = shade(sh, -0.18), acc = L.accent;
  const fwd = { hip: [32, 50], knee: [44.5, 59.5], ankle: [40, 76.5], foot: 8 };
  const bck = { hip: [30, 50], knee: [26.5, 65], ankle: [14, 72], foot: 96 };
  const p = L.pose === 1;
  const near = p ? bck : fwd, far = p ? fwd : bck;
  const armF = { s: [37.5, 29], e: [44, 37.5], h: [50.5, 32] }, armB = { s: [34, 29], e: [27.5, 37.5], h: [21.5, 43.5] };
  const nearArm = p ? armB : armF, farArm = p ? armF : armB;
  const shoe = (a: number[], ang: number, dark: boolean) => `<g transform="translate(${a[0]} ${a[1]}) rotate(${ang}) scale(.84)">
    <path d="M-2.2 -2.2 C-1.4 -5.6 4 -6.8 8.4 -3.6 L13.6 0.2 C14.8 1.2 14.4 3.2 12.8 3.2 L-2.2 3.2 Z" fill="${dark ? shade(acc, -0.3) : acc}"/>
    <path d="M-2.2 3.2 L12.8 3.2 C14.4 3.2 15 2 14.4 1 L-2.2 1.2 Z" fill="#000" opacity=".12"/>
    <path d="M2 -2.6 L6.6 -0.4 M4 -4 L8.4 -1.8" stroke="#fff" stroke-width=".7" stroke-linecap="round" opacity=".85"/>
    <path d="M0.4 0.4 C4 -0.8 8 0.2 11.6 2.2" stroke="#fff" stroke-width="1" stroke-linecap="round" fill="none" opacity=".9"/>
    <rect x="-2.6" y="3" width="17.6" height="2.2" rx="1.1" fill="${dark ? '#D5D8DC' : '#fff'}"/>
    <rect x="-2.6" y="4.2" width="17.6" height="1" rx=".5" fill="#000" opacity=".18"/></g>`;
  const leg = (g: typeof fwd, dark: boolean) => {
    const sk = dark ? dk : skin;
    return `${seg(g.hip, g.knee, 8, sk)}${seg(g.knee, g.ankle, 5.4, sk)}
      ${seg(lerp(g.knee, g.ankle, 0.1), lerp(g.knee, g.ankle, 0.5), 6.4, sk)}
      ${seg(lerp(g.hip, g.knee, 0.15), lerp(g.hip, g.knee, 0.85), 2, shade(sk, 0.18), 'opacity=".5"')}
      ${seg(g.hip, lerp(g.hip, g.knee, 0.62), 8.4, dark ? shade(SHORTS, -0.25) : SHORTS)}
      ${band(g.hip, g.knee, 0.6, 4.4, acc)}
      ${seg(g.ankle, lerp(g.knee, g.ankle, 0.8), 5.4, '#F2F3F5')}
      ${shoe(g.ankle, g.foot, dark)}`;
  };
  const arm = (a: typeof armF, dark: boolean) => {
    const sk = dark ? dk : skin, sl = dark ? shDk : sh;
    return `${seg(a.s, a.e, 5, sk)}${seg(a.e, a.h, 4, sk)}${seg(a.s, lerp(a.s, a.e, 0.55), 6.2, sl)}<circle cx="${a.h[0]}" cy="${a.h[1]}" r="2.1" fill="${sk}"/>`;
  };
  const band2 = L.tier != null ? band(nearArm.s, nearArm.e, 0.78, 2.6, METAL[Math.max(0, Math.min(6, L.tier))]) : '';
  const watch = `${seg(lerp(nearArm.e, nearArm.h, 0.72), lerp(nearArm.e, nearArm.h, 0.86), 4.1, '#181B20')}${seg(lerp(nearArm.e, nearArm.h, 0.76), lerp(nearArm.e, nearArm.h, 0.82), 2.6, '#7FD3FF')}`;
  return wrap('0 0 64 92', 64, 92, `
    <ellipse cx="29" cy="85.4" rx="19" ry="2.4" fill="#000" opacity=".4"/>
    ${leg(far, true)}${arm(farArm, true)}
    <path d="M29.6 25.4 C35.4 23.2 42.4 25.2 43.2 31 C43.8 37.4 40.8 43.4 38.8 50.8 L27.4 51.4 C26.6 43.4 27 32.4 29.6 25.4 Z" fill="${sh}"/>
    <path d="M29.6 25.4 C27 32.4 26.6 43.4 27.4 51.4 L31.6 51.2 C30.6 42 31.4 33 34 26.6 Z" fill="#000" opacity=".13"/>
    <path d="M35 31 C38.6 33 41 32.8 43 31.6" stroke="#000" stroke-opacity=".1" stroke-width="1.4" fill="none"/>
    <path d="M41.4 30.4 C42 37 40.2 43.4 38.4 50.4" stroke="${acc}" stroke-width="1.5" fill="none" stroke-linecap="round"/>
    <path d="M27.6 49.6 L38.8 49 L39.4 52.6 L27.6 53.2 Z" fill="${SHORTS}"/>
    <path d="M27.6 49.6 L38.8 49 L38.9 50.2 L27.6 50.8 Z" fill="${acc}"/>
    ${head(L, 36.5, 14)}
    ${leg(near, false)}
    ${arm(nearArm, false)}${band2}${watch}
  `);
}

// ---------- ciclista ----------
export function bikeSvg(L: Look): string {
  const skin = L.skin, dk = shade(skin, -0.22), sh = L.shirt, acc = L.accent, fr = acc;
  const ang = (L.wheel || 0);
  const wheel = (cx: number, cy: number) => {
    let sp = ''; for (let i = 0; i < 12; i++) { const a = ((i * 30 + ang) * Math.PI) / 180; sp += `<line x1="${cx}" y1="${cy}" x2="${(cx + 13 * Math.cos(a)).toFixed(2)}" y2="${(cy + 13 * Math.sin(a)).toFixed(2)}" stroke="#AEB4BB" stroke-width=".45"/>`; }
    return `<circle cx="${cx}" cy="${cy}" r="14.6" fill="none" stroke="#15181C" stroke-width="2.6"/><circle cx="${cx}" cy="${cy}" r="13.2" fill="none" stroke="#9097A0" stroke-width=".9"/>${sp}<circle cx="${cx}" cy="${cy}" r="1.8" fill="#C8CDD3"/>`;
  };
  const W1 = [20, 55], W2 = [72, 55], BB = [43, 55], ST = [37, 36], HT = [63, 35], HD = [62, 30];
  const p = L.pose === 1;
  const crankA = p ? [46.5, 60.5] : [39.5, 49.5], crankB = p ? [39.5, 49.5] : [46.5, 60.5];
  const hip = [38, 33.5], sho = [55, 22.5], hand = [64.5, 30.5], elbow = [60.5, 27.5];
  const legF = (pedal: number[], dark: boolean) => {
    const knee = [pedal[1] > 55 ? 52.5 : 49.5, pedal[1] > 55 ? 43.5 : 39]; const c = dark ? dk : skin;
    return `${seg(hip, knee, 7.4, c)}${seg(knee, pedal, 5, c)}${seg(hip, lerp(hip, knee, 0.62), 8.2, dark ? '#0C0F14' : '#171B23')}${band(hip, knee, 0.6, 4.4, acc)}${seg(lerp(knee, pedal, 0.62), pedal, 5.2, '#F2F3F5')}<path d="M${pedal[0] - 3} ${pedal[1] - 1.4} h8 c1 0 1.6 .8 1.2 1.8 h-9.2 Z" fill="${dark ? shade(acc, -0.3) : acc}"/><rect x="${pedal[0] - 3.4}" y="${pedal[1] + 0.2}" width="9.4" height="1.6" rx=".8" fill="#fff"/>`;
  };
  return wrap('0 0 94 72', 94, 72, `
    <ellipse cx="46" cy="70" rx="38" ry="2.4" fill="#000" opacity=".4"/>
    ${wheel(W1[0], W1[1])}${wheel(W2[0], W2[1])}
    ${seg(W1, BB, 2.2, fr)}${seg(W1, ST, 2.2, fr)}${seg(BB, ST, 2.6, fr)}${seg(ST, HT, 2.6, fr)}${seg(BB, HT, 3.2, fr)}${seg(HT, W2, 2.2, '#2A2E35')}${seg(HT, HD, 2.4, '#2A2E35')}
    ${seg(HD, [67.5, 30], 2.2, '#2A2E35')}${seg([34, 34.4], [40.5, 34.4], 2.6, '#15181C')}${seg(ST, [34, 34.4], 1.8, '#9097A0')}
    <circle cx="${BB[0]}" cy="${BB[1]}" r="4" fill="none" stroke="#8A9099" stroke-width="1"/>
    ${seg(BB, crankB, 1.6, '#8A9099')}${legF(crankB, true)}
    <path d="M37 30 C38 28.4 40.4 28 43 29 L50 23 C53 21 57 21 58.6 23.6 L57 26.6 L50.4 27.4 L45 32.6 C42.4 35 39 35.6 37 34 Z" fill="${sh}"/>
    <path d="M37 30 C38 28.4 40.4 28 43 29 L45 32.6 C42.4 35 39 35.6 37 34 Z" fill="#171B23"/>
    ${seg(sho, elbow, 4.4, skin)}${seg(elbow, hand, 3.6, skin)}${seg(sho, lerp(sho, elbow, 0.6), 5.4, sh)}<circle cx="${hand[0]}" cy="${hand[1]}" r="2.1" fill="#171B23"/>
    ${L.tier != null ? band(sho, elbow, 0.8, 2.6, METAL[Math.max(0, Math.min(6, L.tier))]) : ''}
    ${head({ ...L, head: 'nada' }, 62.5, 11, L.helmet || acc)}
    ${seg(BB, crankA, 1.6, '#8A9099')}${legF(crankA, false)}
  `);
}

// ---------- motorista ----------
export function motoSvg(L: Look): string {
  const skin = L.skin, sh = L.shirt, shDk = shade(sh, -0.2), body = L.motoColor || '#0A0A0A', hel = L.helmet || '#E5192B';
  const bodyDk = shade(body, body === '#0A0A0A' ? 0.12 : -0.28), bodyLt = shade(body, body === '#0A0A0A' ? 0.28 : 0.28);
  const ang = L.wheel || 0;
  const wheel = (cx: number, cy: number) => {
    let sp = ''; for (let i = 0; i < 5; i++) { const a = ((i * 72 + ang) * Math.PI) / 180; sp += `<line x1="${cx}" y1="${cy}" x2="${(cx + 10.6 * Math.cos(a)).toFixed(2)}" y2="${(cy + 10.6 * Math.sin(a)).toFixed(2)}" stroke="#8F959C" stroke-width="2.2" stroke-linecap="round"/>`; }
    return `<circle cx="${cx}" cy="${cy}" r="15" fill="#101214"/><circle cx="${cx}" cy="${cy}" r="11.6" fill="none" stroke="#9AA0A8" stroke-width="1.4"/>${sp}<circle cx="${cx}" cy="${cy}" r="7.6" fill="none" stroke="#C9CED4" stroke-width=".8" stroke-opacity=".8"/><circle cx="${cx}" cy="${cy}" r="2.4" fill="#C9CED4"/>`;
  };
  const hip = [44, 31], shoulder = [66, 20], hand = [87, 27], elbow = [78, 25], knee = [62, 37], foot = [53, 52];
  return wrap('0 0 124 74', 124, 74, `
    <ellipse cx="60" cy="71" rx="50" ry="2.6" fill="#000" opacity=".45"/>
    ${wheel(24, 56)}${wheel(98, 56)}
    <path d="M98 56 L86 29" stroke="#C9CED4" stroke-width="3" stroke-linecap="round"/><path d="M98 56 L87.4 32" stroke="#1A1C1F" stroke-width="1.6" stroke-linecap="round"/>
    <path d="M24 56 L53 53" stroke="#2A2D31" stroke-width="4" stroke-linecap="round"/><path d="M24 56 L53 53" stroke="#8F959C" stroke-width="1" stroke-linecap="round"/>
    <path d="M52 58 C40 59 24 61 14 62.6" stroke="#9AA0A8" stroke-width="4.2" stroke-linecap="round"/><path d="M52 58 C40 59 24 61 14 62.6" stroke="#000" stroke-opacity=".25" stroke-width="1.2" stroke-linecap="round"/><circle cx="13.2" cy="62.7" r="2.2" fill="#1A1C1F"/>
    <rect x="46" y="42" width="22" height="16" rx="3" fill="#2B2F34"/>
    <rect x="49" y="44" width="16" height="3" rx="1" fill="#3A3F45"/><rect x="49" y="49" width="16" height="3" rx="1" fill="#3A3F45"/><circle cx="58" cy="55" r="2.2" fill="#555B62"/>
    <path d="M66 41 C74 38 80 34 86 30" stroke="#1D2024" stroke-width="3" stroke-linecap="round" fill="none"/>
    <path d="M24 44 L48 42" stroke="#1D2024" stroke-width="2" stroke-linecap="round"/>
    <path d="M98 26 L102 27 L103 34 L96 36 Z" fill="${shade(body, -0.15)}" opacity=".0"/>
    <path d="M96 40 C100 38 106 42 108 49 L100 48 C98 45 96 43 96 40 Z" fill="${body}"/>
    <path d="M12 31 C16 28 28 28.6 36 30.6 L50 32.4 L48 36 L30 36.6 C22 36.4 16 34.6 12 31 Z" fill="${body}"/>
    <path d="M12 31 C16 28 28 28.6 36 30.6 L40 31 L30 33 C22 33.4 16 33 12 31 Z" fill="#fff" opacity=".18"/>
    <path d="M28 30.8 C36 29 46 29.4 56 31.6 L54 35.4 C46 36.6 34 36.2 27 35 Z" fill="#14161A"/>
    <path d="M54 30 C60 24 76 24.4 86 28 C88.6 29 89 32 87.4 34 C80 37 66 38.2 56 37 Z" fill="${body}"/>
    <path d="M54 30 C60 24 76 24.4 86 28 C80 27.6 66 28 56 32 Z" fill="#fff" opacity=".22"/>
    <path d="M56 37 C66 38.2 80 37 87.4 34 L88 36 C80 40 66 40.4 55 39 Z" fill="#000" opacity=".28"/>
    <ellipse cx="90.6" cy="32" rx="3.2" ry="3.6" fill="#EEF3F7"/><ellipse cx="91.4" cy="32" rx="1.6" ry="2.2" fill="#FFE9A8"/>
    <path d="M86 26 C88 21 93 21 95 25 L89 27 Z" fill="#9AB6CC" opacity=".6"/>
    ${seg([81, 27], [89, 27], 2.4, '#15181C')}
    ${seg(hip, knee, 8, '#1B2029')}${seg(knee, foot, 5.6, '#1B2029')}${seg(knee, foot, 2, '#FFFFFF', 'stroke-opacity=".07"')}
    <path d="M${foot[0] - 4} ${foot[1] - 2} h9.6 c1.8 0 2.6 1.2 2.4 2.8 h-12.4 Z" fill="#111317"/><rect x="${foot[0] - 4.4}" y="${foot[1] + 0.2}" width="13.6" height="2" rx="1" fill="#2A2E35"/>
    <path d="M${hip[0] - 4} ${hip[1] + 1} C${hip[0]} ${hip[1] - 5} ${shoulder[0] - 8} ${shoulder[1] + 1} ${shoulder[0] - 4} ${shoulder[1] - 4} C${shoulder[0]} ${shoulder[1] - 7.4} ${shoulder[0] + 7} ${shoulder[1] - 5.6} ${shoulder[0] + 7.6} ${shoulder[1] - 1} C${shoulder[0] + 7} ${shoulder[1] + 4} ${shoulder[0] + 2} ${shoulder[1] + 9} ${hip[0] + 8} ${hip[1] + 5} Z" fill="${sh}"/>
    <path d="M${hip[0] - 4} ${hip[1] + 1} C${hip[0]} ${hip[1] - 5} ${shoulder[0] - 8} ${shoulder[1] + 1} ${shoulder[0] - 4} ${shoulder[1] - 4} L${shoulder[0] - 4} ${shoulder[1] + 2} C${shoulder[0] - 10} ${shoulder[1] + 6} ${hip[0] + 2} ${hip[1] + 4} ${hip[0] - 4} ${hip[1] + 1} Z" fill="#000" opacity=".16"/>
    <path d="M${hip[0] + 6} ${hip[1] - 1} C${hip[0] + 14} ${hip[1] - 8} ${shoulder[0] - 2} ${shoulder[1] - 1} ${shoulder[0] + 4} ${shoulder[1] - 3}" stroke="${L.accent}" stroke-width="1.6" fill="none" stroke-linecap="round"/>
    ${seg(shoulder, elbow, 5.4, sh)}${seg(elbow, hand, 4.4, sh)}${seg(elbow, hand, 1.4, shDk, 'opacity=".5"')}
    ${L.tier != null ? band(shoulder, elbow, 0.55, 3.2, METAL[Math.max(0, Math.min(6, L.tier))]) : ''}
    <circle cx="${hand[0]}" cy="${hand[1]}" r="3" fill="#15181C"/>
    ${head({ ...L, head: 'nada' }, 74, 12, hel)}
  `);
}
