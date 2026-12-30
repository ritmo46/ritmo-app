// Avatares realistas con volumen: degradados cilíndricos en cada miembro, pliegues de ropa, rostro detallado y equipamiento.
export type Look = {
  skin: string; accent: string; shirt: string;
  hair?: string; hairColor?: string; beard?: string; glasses?: boolean; head?: string; // head: 'gorra' | 'cinta' | 'nada'
  style?: string; tier?: number; pose?: number; motoColor?: string; helmet?: string; wheel?: number;
};

const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n)));
export function shade(hex: string, amt: number) { // amt -1..1
  const h = hex.replace('#', ''); const n = parseInt(h.length === 3 ? h.split('').map((c) => c + c).join('') : h, 16);
  const f = (v: number) => clamp(amt < 0 ? v * (1 + amt) : v + (255 - v) * amt);
  return '#' + [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => f(v).toString(16).padStart(2, '0')).join('');
}
const METAL = ['#C97B3A', '#C3CAD5', '#F0B41A', '#5FCBF7', '#A664F7', '#EA474C', '#FFC72E'];
type P = number[];
const lerp = (a: P, b: P, t: number): P => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const f2 = (n: number) => +n.toFixed(2);

// Constructor: acumula degradados y formas con ids únicos por avatar.
class B {
  defs: string[] = []; n = 0; constructor(public u: string) {}
  id() { return `${this.u}${this.n++}`; }
  grad(stops: [number, string, number?][], x1: number, y1: number, x2: number, y2: number) {
    const id = this.id();
    this.defs.push(`<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${f2(x1)}" y1="${f2(y1)}" x2="${f2(x2)}" y2="${f2(y2)}">${stops.map((s) => `<stop offset="${s[0]}" stop-color="${s[1]}"${s[2] != null ? ` stop-opacity="${s[2]}"` : ''}/>`).join('')}</linearGradient>`);
    return `url(#${id})`;
  }
  rad(stops: [number, string, number?][], cx: number, cy: number, r: number) {
    const id = this.id();
    this.defs.push(`<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${f2(cx)}" cy="${f2(cy)}" r="${f2(r)}">${stops.map((s) => `<stop offset="${s[0]}" stop-color="${s[1]}"${s[2] != null ? ` stop-opacity="${s[2]}"` : ''}/>`).join('')}</radialGradient>`);
    return `url(#${id})`;
  }
  // Miembro cónico (cápsula con radios distintos) con sombreado cilíndrico.
  taper(a: P, b: P, r1: number, r2: number, c: string, light = 0.2, dark = 0.3) {
    const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1; let nx = dy / L, ny = -dx / L;
    if (nx * 0.45 + ny * -0.9 < 0) { nx = -nx; ny = -ny; } // la luz llega desde arriba-delante
    const m = lerp(a, b, 0.5), r = (r1 + r2) / 2;
    const g = this.grad([[0, shade(c, light)], [0.42, c], [1, shade(c, -dark)]], m[0] + nx * r, m[1] + ny * r, m[0] - nx * r, m[1] - ny * r);
    const px = -dy / L, py = dx / L;
    const pts = [[a[0] + px * r1, a[1] + py * r1], [b[0] + px * r2, b[1] + py * r2], [b[0] - px * r2, b[1] - py * r2], [a[0] - px * r1, a[1] - py * r1]].map((q) => `${f2(q[0])},${f2(q[1])}`).join(' ');
    return `<polygon points="${pts}" fill="${g}"/><circle cx="${f2(a[0])}" cy="${f2(a[1])}" r="${r1}" fill="${g}"/><circle cx="${f2(b[0])}" cy="${f2(b[1])}" r="${r2}" fill="${g}"/>`;
  }
}
const line = (p: P, q: P, w: number, c: string, o = 1) => `<line x1="${f2(p[0])}" y1="${f2(p[1])}" x2="${f2(q[0])}" y2="${f2(q[1])}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-opacity="${o}"/>`;
const band = (p: P, q: P, t: number, w: number, c: string, sw = 1.5) => {
  const m = lerp(p, q, t), dx = q[0] - p[0], dy = q[1] - p[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
  return `<line x1="${f2(m[0] - nx * w)}" y1="${f2(m[1] - ny * w)}" x2="${f2(m[0] + nx * w)}" y2="${f2(m[1] + ny * w)}" stroke="${c}" stroke-width="${sw}" stroke-linecap="round"/>`;
};
let SEQ = 0;
const uid = (_L: Look, k: string) => k + (SEQ++ % 100000).toString(36) + '_';
const wrap = (b: B, vb: string, w: number, h: number, body: string) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" width="${w}" height="${h}"><defs>${b.defs.join('')}</defs>${body}</svg>`;
const SHORTS = '#161A22';

// ---------- cabeza (perfil mirando a la derecha) ----------
function head(b: B, L: Look, cx: number, cy: number, helmetColor?: string, k = 1) {
  const big = k > 1;
  const skin = L.skin, dk = shade(skin, -0.24), lt = shade(skin, 0.22), hc = L.hairColor || '#2B1B12';
  const hair = L.hair || 'corto', beard = L.beard || 'no', hw = helmetColor ? 'casco' : (L.head || 'gorra');
  const skinG = b.rad([[0, shade(skin, 0.16)], [0.6, skin], [1, shade(skin, -0.2)]], cx + 2, cy - 1.5, 9);
  const hairG = b.grad([[0, shade(hc, 0.3)], [0.5, hc], [1, shade(hc, -0.35)]], cx + 2, cy - 8, cx - 4, cy + 4);
  const hairBack = hw === 'casco' ? '' : hair === 'largo'
    ? `<path d="M${cx - 5.5} ${cy - 3} C${cx - 10.5} ${cy + 2} ${cx - 11} ${cy + 11} ${cx - 8.6} ${cy + 16.4} C${cx - 5} ${cy + 14.4} ${cx - 2.4} ${cy + 9} ${cx - 2.4} ${cy + 3} Z" fill="${hairG}"/><path d="M${cx - 7} ${cy + 1} C${cx - 8.4} ${cy + 6} ${cx - 8.2} ${cy + 11} ${cx - 7.2} ${cy + 14}" stroke="${shade(hc, 0.3)}" stroke-width=".5" fill="none" opacity=".6"/><path d="M${cx - 5} ${cy + 2} C${cx - 5.6} ${cy + 7} ${cx - 5.2} ${cy + 11} ${cx - 4.4} ${cy + 13}" stroke="${shade(hc, -0.3)}" stroke-width=".5" fill="none" opacity=".6"/>`
    : hair === 'coleta' ? `<path d="M${cx - 5} ${cy - 3.4} C${cx - 11.4} ${cy - 3} ${cx - 13.4} ${cy + 4} ${cx - 10.4} ${cy + 11} C${cx - 8.6} ${cy + 6} ${cx - 7.4} ${cy + 1.4} ${cx - 3.8} ${cy - 0.8} Z" fill="${hairG}"/><path d="M${cx - 10} ${cy + 0} C${cx - 11.4} ${cy + 3} ${cx - 11.6} ${cy + 7} ${cx - 10.6} ${cy + 9.6}" stroke="${shade(hc, 0.3)}" stroke-width=".5" fill="none" opacity=".7"/><ellipse cx="${cx - 5.6}" cy="${cy - 2.6}" rx="1.3" ry="1.7" fill="${L.accent}"/>` : '';
  const hairTop = hw === 'casco' ? '' : hair === 'rapado'
    ? `<path d="M${cx - 5.8} ${cy - 0.6} C${cx - 6.8} ${cy - 6.8} ${cx - 1} ${cy - 8.6} ${cx + 3.2} ${cy - 7.4} C${cx + 5.8} ${cy - 6.4} ${cx + 6.2} ${cy - 4.4} ${cx + 6.2} ${cy - 3.2} C${cx + 3} ${cy - 5.6} ${cx - 2} ${cy - 5.8} ${cx - 4.8} ${cy - 2.6} Z" fill="${hc}" opacity=".42"/>`
    : hair === 'rizado' ? [[-4.8, -3.6], [-3.6, -6], [-1.2, -7.4], [1.6, -7.8], [4.2, -6.6], [5.6, -4.2], [-5.8, -1], [-2.4, -4.6], [0.4, -5.8], [3.2, -4.8]].map((p, i) => `<circle cx="${cx + p[0]}" cy="${cy + p[1]}" r="2.5" fill="${i % 2 ? shade(hc, 0.14) : hc}"/>`).join('') + `<circle cx="${cx - 0.6}" cy="${cy - 6.6}" r="1" fill="${shade(hc, 0.4)}" opacity=".6"/>`
    : `<path d="M${cx - 6.4} ${cy + 0.8} C${cx - 8} ${cy - 7} ${cx - 1} ${cy - 9.4} ${cx + 3.4} ${cy - 8} C${cx + 6.2} ${cy - 7} ${cx + 7} ${cy - 4.2} ${cx + 6.6} ${cy - 2.2} C${cx + 5.2} ${cy - 3.6} ${cx + 3.4} ${cy - 4.6} ${cx + 1} ${cy - 4.8} C${cx - 1.6} ${cy - 4.8} ${cx - 3.4} ${cy - 3.2} ${cx - 4.2} ${cy - 1.2} C${cx - 4.8} ${cy} ${cx - 4.8} ${cy + 1.6} ${cx - 5} ${cy + 3.6} Z" fill="${hairG}"/><path d="M${cx - 3} ${cy - 6.6} C${cx} ${cy - 8} ${cx + 3} ${cy - 7.4} ${cx + 4.6} ${cy - 5.8}" stroke="${shade(hc, 0.4)}" stroke-width=".6" fill="none" opacity=".7" stroke-linecap="round"/><path d="M${cx - 5.2} ${cy - 2.4} C${cx - 5.8} ${cy - 0.6} ${cx - 5.8} ${cy + 1.4} ${cx - 5.4} ${cy + 3.4}" stroke="${shade(hc, -0.3)}" stroke-width=".6" fill="none" opacity=".6"/>`;
  const beardSvg = beard === 'no' ? '' : (() => { const long = beard === 'larga'; const bg = b.grad([[0, shade(hc, 0.2)], [1, shade(hc, -0.3)]], cx, cy + 3, cx, cy + (long ? 11 : 8)); return `<path d="M${cx - 2.6} ${cy + 1.6} C${cx - 2.2} ${cy + (long ? 11.6 : 9)} ${cx + 4.4} ${cy + (long ? 11.2 : 8.8)} ${cx + 6.5} ${cy + 3.8} C${cx + 5} ${cy + 5.4} ${cx + 3} ${cy + 5.2} ${cx + 2} ${cy + 4.2} C${cx + 1} ${cy + 3.6} ${cx + 0} ${cy + 3.8} ${cx - 0.6} ${cy + 3} C${cx - 1.4} ${cy + 2.4} ${cx - 2} ${cy + 1.8} ${cx - 2.6} ${cy + 1.6} Z" fill="${bg}"/><path d="M${cx + 2.4} ${cy + 5.6} q1.7 -0.5 3.4 0.1" stroke="${shade(hc, -0.2)}" stroke-width="1.1" fill="none" stroke-linecap="round"/>`; })();
  const glasses = L.glasses ? (() => { const lg = b.grad([[0, '#5C6C7D'], [0.5, '#1B2027'], [1, '#07090B']], cx, cy - 2, cx + 6, cy + 3); return `<path d="M${cx + 0.2} ${cy - 2} H${cx + 7.4} V${cy + 0.8} C${cx + 7.4} ${cy + 2.6} ${cx + 6} ${cy + 3.2} ${cx + 4.6} ${cy + 3.2} H${cx + 3} C${cx + 1.2} ${cy + 3.2} ${cx + 0.2} ${cy + 2} ${cx + 0.2} ${cy + 0.4} Z" fill="${lg}" stroke="#0A0C0F" stroke-width=".5"/><path d="M${cx + 1.2} ${cy - 1.2} L${cx + 3.2} ${cy - 1.2} L${cx + 1.6} ${cy + 1.4}" stroke="#fff" stroke-opacity=".4" stroke-width=".6" fill="none"/><line x1="${cx + 0.2}" y1="${cy - 1.2}" x2="${cx - 4.6}" y2="${cy - 0.6}" stroke="#0A0C0F" stroke-width=".9" stroke-linecap="round"/>`; })() : '';
  let wear = '';
  if (hw === 'gorra') {
    const cg = b.grad([[0, shade(L.accent, 0.22)], [0.55, L.accent], [1, shade(L.accent, -0.3)]], cx + 2, cy - 10, cx - 4, cy);
    const vg = b.grad([[0, shade(L.accent, -0.05)], [1, shade(L.accent, -0.42)]], cx + 6, cy - 5, cx + 12, cy - 1);
    wear = `<path d="M${cx - 7} ${cy - 0.6} C${cx - 7.8} ${cy - 9.4} ${cx - 0.6} ${cy - 11.4} ${cx + 4} ${cy - 9.4} C${cx + 6.6} ${cy - 8.2} ${cx + 7.4} ${cy - 5.4} ${cx + 7.2} ${cy - 3.6} L${cx - 7} ${cy - 3} Z" fill="${cg}"/>
      <path d="M${cx + 0.4} ${cy - 10.4} C${cx - 1} ${cy - 7.6} ${cx - 1.4} ${cy - 5} ${cx - 1} ${cy - 3.2}" stroke="#000" stroke-opacity=".22" stroke-width=".5" fill="none"/><path d="M${cx + 3.4} ${cy - 9.6} C${cx + 4} ${cy - 7} ${cx + 4.2} ${cy - 5} ${cx + 3.8} ${cy - 3.4}" stroke="#000" stroke-opacity=".22" stroke-width=".5" fill="none"/>
      <circle cx="${cx + 0.8}" cy="${cy - 10.6}" r=".9" fill="${shade(L.accent, -0.2)}"/>
      <path d="M${cx - 7} ${cy - 3.4} L${cx + 7.2} ${cy - 3.8}" stroke="#000" stroke-opacity=".3" stroke-width="1.2"/>
      <path d="M${cx + 5.6} ${cy - 5.6} C${cx + 9.6} ${cy - 5.8} ${cx + 13.4} ${cy - 4.2} ${cx + 14.4} ${cy - 2.6} C${cx + 10} ${cy - 2.2} ${cx + 7.4} ${cy - 2.8} ${cx + 5.6} ${cy - 3.5} Z" fill="${vg}"/>
      <path d="M${cx + 6.4} ${cy - 5.2} C${cx + 9.4} ${cy - 5.2} ${cx + 12.4} ${cy - 4} ${cx + 13.4} ${cy - 3}" stroke="#fff" stroke-opacity=".3" stroke-width=".5" fill="none"/>
      <path d="M${cx + 2.2} ${cy - 8.2} C${cx + 4} ${cy - 7.8} ${cx + 5.6} ${cy - 6.6} ${cx + 6.4} ${cy - 5}" stroke="#fff" stroke-opacity=".3" stroke-width=".7" fill="none" stroke-linecap="round"/>
      <circle cx="${cx + 4.6}" cy="${cy - 6.4}" r="1.1" fill="#fff" opacity=".9"/>`;
  }
  if (hw === 'bici') {
    const hc2 = L.helmet || L.accent; const g = b.grad([[0, shade(hc2, 0.34)], [0.5, hc2], [1, shade(hc2, -0.4)]], cx + 3, cy - 11, cx - 5, cy + 1);
    wear = `<path d="M${cx - 7.6} ${cy + 0.8} C${cx - 8.6} ${cy - 9.6} ${cx - 0.6} ${cy - 12.4} ${cx + 4.6} ${cy - 10} C${cx + 7.8} ${cy - 8.6} ${cx + 8.4} ${cy - 5.4} ${cx + 8} ${cy - 3.4} L${cx - 7.4} ${cy - 2.6} Z" fill="${g}"/>
      <path d="M${cx - 5} ${cy - 3.2} C${cx - 5.6} ${cy - 7.6} ${cx - 3} ${cy - 10} ${cx - 0.6} ${cy - 10.8}" stroke="#14181D" stroke-width="1.5" fill="none" stroke-linecap="round"/><path d="M${cx - 1.4} ${cy - 3.2} C${cx - 1.8} ${cy - 7} ${cx - 0.6} ${cy - 9.6} ${cx + 1.4} ${cy - 10.6}" stroke="#14181D" stroke-width="1.5" fill="none" stroke-linecap="round"/><path d="M${cx + 2.4} ${cy - 3.4} C${cx + 2.6} ${cy - 6.6} ${cx + 3.6} ${cy - 8.6} ${cx + 4.8} ${cy - 9.4}" stroke="#14181D" stroke-width="1.4" fill="none" stroke-linecap="round"/>
      <path d="M${cx - 4} ${cy - 9} C${cx - 1} ${cy - 11} ${cx + 3} ${cy - 10.4} ${cx + 5} ${cy - 8.6}" stroke="#fff" stroke-opacity=".5" stroke-width="1" fill="none" stroke-linecap="round"/>
      <path d="M${cx - 0.4} ${cy - 2.6} L${cx - 0.4} ${cy + 4.6} M${cx + 5.4} ${cy - 3.2} L${cx + 5.2} ${cy + 1.4}" stroke="#14181D" stroke-width=".7" stroke-opacity=".8"/><path d="M${cx + 5.4} ${cy - 3.2} C${cx + 8.6} ${cy - 3.4} ${cx + 10.6} ${cy - 2.6} ${cx + 11} ${cy - 1.6} C${cx + 9} ${cy - 1.6} ${cx + 7} ${cy - 1.8} ${cx + 5.4} ${cy - 2.4} Z" fill="${shade(hc2, -0.35)}"/>`.replace("${''}", '');
  }
  if (hw === 'cinta') wear = `<path d="M${cx - 6.6} ${cy - 3.6} C${cx - 2} ${cy - 6} ${cx + 3.4} ${cy - 5.8} ${cx + 6.8} ${cy - 3.6} L${cx + 6.8} ${cy - 1} C${cx + 3.4} ${cy - 3.2} ${cx - 2} ${cy - 3.4} ${cx - 6.6} ${cy - 1} Z" fill="${b.grad([[0, shade(L.accent, 0.2)], [1, shade(L.accent, -0.25)]], cx, cy - 6, cx, cy - 1)}"/><path d="M${cx - 5} ${cy - 3.4} C${cx - 1} ${cy - 5} ${cx + 3} ${cy - 4.8} ${cx + 5.6} ${cy - 3.4}" stroke="#fff" stroke-opacity=".3" stroke-width=".5" fill="none"/>`;
  const helmet = helmetColor ? (() => {
    const hg = b.grad([[0, shade(helmetColor, 0.32)], [0.5, helmetColor], [1, shade(helmetColor, -0.38)]], cx + 3, cy - 11, cx - 5, cy + 5);
    const vg = b.grad([[0, '#6E8196'], [0.5, '#1B2128'], [1, '#050607']], cx + 1, cy - 4, cx + 9, cy + 2);
    return `<path d="M${cx - 7.6} ${cy + 3.4} C${cx - 9.2} ${cy - 8} ${cx - 1} ${cy - 12.2} ${cx + 5} ${cy - 9.6} C${cx + 9} ${cy - 7.8} ${cx + 9.8} ${cy - 2} ${cx + 9.2} ${cy + 2} L${cx + 7.4} ${cy + 5.2} C${cx + 3} ${cy + 6.2} ${cx - 3.2} ${cy + 6.2} ${cx - 7.6} ${cy + 3.4} Z" fill="${hg}"/>
      <path d="M${cx + 1.6} ${cy - 4} C${cx + 6.4} ${cy - 5} ${cx + 9.6} ${cy - 2.8} ${cx + 9.4} ${cy + 0.8} C${cx + 6.4} ${cy + 1.2} ${cx + 3.2} ${cy + 0.8} ${cx + 1.6} ${cy - 0.6} Z" fill="${vg}"/>
      <path d="M${cx + 3} ${cy - 3} L${cx + 6} ${cy - 3.4}" stroke="#fff" stroke-opacity=".55" stroke-width=".8" stroke-linecap="round"/>
      <path d="M${cx - 4.4} ${cy - 8} C${cx} ${cy - 10.6} ${cx + 4.8} ${cy - 9.6} ${cx + 6} ${cy - 7.6}" stroke="#fff" stroke-opacity=".5" stroke-width="1.1" fill="none" stroke-linecap="round"/>
      <path d="M${cx - 6.6} ${cy + 3.6} C${cx - 2} ${cy + 5.6} ${cx + 3} ${cy + 5.6} ${cx + 7.6} ${cy + 4.4}" stroke="#000" stroke-opacity=".3" stroke-width=".9" fill="none"/>
      <path d="M${cx - 5} ${cy - 1} L${cx - 1} ${cy - 5.6}" stroke="${L.accent}" stroke-width="1.2" stroke-opacity=".9" stroke-linecap="round"/>`;
  })() : '';
  const face = helmetColor ? '' : `
    <path d="M${cx + 1.2} ${cy - 3.4} q2.8 -1.2 5.2 0.4" stroke="${shade(hc, -0.15)}" stroke-width="1.15" stroke-linecap="round" fill="none"/>
    ${L.glasses ? '' : big
      ? `<ellipse cx="${cx + 3.7}" cy="${cy - 0.2}" rx="1.9" ry="2.2" fill="#FBFAF7"/><circle cx="${cx + 4.2}" cy="${cy - 0.1}" r="1.35" fill="${b.rad([[0, '#8A5A36'], [0.7, '#4A2E1B'], [1, '#2A170D']], cx + 4.2, cy - 0.1, 1.4)}"/><circle cx="${cx + 4.3}" cy="${cy - 0.1}" r=".65" fill="#050303"/><circle cx="${cx + 4.8}" cy="${cy - 0.7}" r=".5" fill="#fff"/><circle cx="${cx + 3.7}" cy="${cy + 0.6}" r=".25" fill="#fff" opacity=".8"/><path d="M${cx + 1.6} ${cy - 1.2} q2.3 -2 4.6 -0.2" stroke="#1B0F0A" stroke-width=".8" fill="none" stroke-linecap="round"/><path d="M${cx + 5.8} ${cy - 1.3} l.9 -.6 M${cx + 5.4} ${cy - 1.8} l.7 -.8" stroke="#1B0F0A" stroke-width=".4" stroke-linecap="round"/>`
      : `<path d="M${cx + 2.2} ${cy - 0.6} q1.6 -1 3.2 0 q-1.6 1.3 -3.2 0 Z" fill="#F4F1EC"/><circle cx="${cx + 4}" cy="${cy - 0.5}" r="0.85" fill="#3B2A20"/><circle cx="${cx + 4}" cy="${cy - 0.5}" r=".42" fill="#050403"/><circle cx="${cx + 4.3}" cy="${cy - 0.8}" r=".25" fill="#fff"/><path d="M${cx + 2} ${cy - 0.9} q2 -1.3 3.8 -0.1" stroke="#3A2318" stroke-width=".55" fill="none" stroke-linecap="round"/>`}
    <path d="M${cx + 6.8} ${cy + 0.4} C${cx + 8.4} ${cy + 1.8} ${cx + 8.2} ${cy + 3.2} ${cx + 6.9} ${cy + 3.5} C${cx + 6.5} ${cy + 3.6} ${cx + 5.8} ${cy + 3.6} ${cx + 5.5} ${cy + 3.4}" fill="${shade(skin, 0.04)}" stroke="${dk}" stroke-width=".35" stroke-linejoin="round"/>
    <path d="M${cx + 6.2} ${cy + 3.3} q0.5 0.4 1.1 0.1" stroke="${shade(skin, -0.45)}" stroke-width=".4" fill="none" stroke-linecap="round"/>
    ${big ? `<path d="M${cx + 2.4} ${cy + 4.6} C${cx + 3.8} ${cy + 6.9} ${cx + 5.8} ${cy + 6.7} ${cx + 6.6} ${cy + 4.7} C${cx + 5} ${cy + 5.2} ${cx + 3.8} ${cy + 5.2} ${cx + 2.4} ${cy + 4.6} Z" fill="#7B2F2B"/><path d="M${cx + 3.2} ${cy + 5.1} C${cx + 4.2} ${cy + 5.4} ${cx + 5.4} ${cy + 5.3} ${cx + 6.2} ${cy + 4.9} L${cx + 6} ${cy + 5.6} C${cx + 5} ${cy + 5.9} ${cx + 3.8} ${cy + 5.8} ${cx + 3.2} ${cy + 5.1} Z" fill="#fff"/>` : `<path d="M${cx + 3.2} ${cy + 5.2} C${cx + 4.4} ${cy + 4.9} ${cx + 5.6} ${cy + 5} ${cx + 6.2} ${cy + 5.4} C${cx + 5.4} ${cy + 6.2} ${cx + 4} ${cy + 6.3} ${cx + 3.2} ${cy + 5.2} Z" fill="#B8645A"/>`}
    <path d="M${cx + 3} ${cy + 5.1} C${cx + 4.4} ${cy + 4.7} ${cx + 5.6} ${cy + 4.8} ${cx + 6.3} ${cy + 5.3}" stroke="#7A332E" stroke-width=".45" fill="none" stroke-linecap="round"/>
    <ellipse cx="${cx + 3.6}" cy="${cy + 2.8}" rx="2" ry="1.2" fill="#E27A6A" opacity=".18"/>
    <path d="M${cx + 7.1} ${cy + 6.6} C${cx + 5.4} ${cy + 8.2} ${cx + 2.6} ${cy + 8} ${cx + 0.6} ${cy + 6.8}" stroke="#000" stroke-opacity=".12" stroke-width=".8" fill="none"/>`;
  const inner = `
    ${hairBack}
    ${big ? '' : `<path d="M${cx - 3} ${cy + 5} L${cx - 2.6} ${cy + 12.4} L${cx + 3.6} ${cy + 12.4} L${cx + 3.2} ${cy + 5.4} Z" fill="${b.grad([[0, shade(skin, -0.12)], [1, shade(skin, -0.4)]], cx, cy + 5, cx, cy + 12)}"/>`}
    <path d="M${cx - 6.4} ${cy - 1} C${cx - 6.6} ${cy - 6.8} ${cx - 1.6} ${cy - 8.4} ${cx + 2.6} ${cy - 7.8} C${cx + 6.8} ${cy - 7.2} ${cx + 7.4} ${cy - 2.6} ${cx + 7.2} ${cy + 0.2} C${cx + 8.2} ${cy + 1.2} ${cx + 7.8} ${cy + 3.2} ${cx + 6.8} ${cy + 3.6} C${cx + 6.6} ${cy + 6.6} ${cx + 3.8} ${cy + 8} ${cx + 0.4} ${cy + 7.6} C${cx - 4} ${cy + 7} ${cx - 6.2} ${cy + 3.2} ${cx - 6.4} ${cy - 1} Z" fill="${skinG}"/>
    <path d="M${cx - 6.4} ${cy - 1} C${cx - 6.2} ${cy + 3.2} ${cx - 4} ${cy + 7} ${cx + 0.4} ${cy + 7.6} C${cx - 2.2} ${cy + 3.4} ${cx - 3.2} ${cy} ${cx - 3.6} ${cy - 3.4} Z" fill="#000" opacity=".1"/>
    <path d="M${cx - 2} ${cy - 0.6} C${cx - 3.4} ${cy - 0.6} ${cx - 3.8} ${cy + 1.4} ${cx - 3} ${cy + 3} C${cx - 2.2} ${cy + 4} ${cx - 0.8} ${cy + 3.6} ${cx - 0.4} ${cy + 2} C${cx - 0.2} ${cy + 0.4} ${cx - 0.8} ${cy - 0.6} ${cx - 2} ${cy - 0.6} Z" fill="${shade(skin, -0.06)}" stroke="${dk}" stroke-width=".35"/><path d="M${cx - 2.2} ${cy + 0.4} C${cx - 1.6} ${cy + 0.6} ${cx - 1.4} ${cy + 1.6} ${cx - 1.9} ${cy + 2.4}" stroke="${dk}" stroke-width=".4" fill="none"/>
    ${face}${beardSvg}${hairTop}${glasses}${wear}${helmet}`;
  return k === 1 ? inner : `<g transform="translate(${cx} ${cy + 3}) scale(${k}) translate(${-cx} ${-(cy + 3)})">${inner}</g>`;
}

const wrapBody = (b: B, ...parts: string[]) => parts.join('');

// ---------- corredor ----------
export function runnerSvg(L: Look): string {
  if (L.style !== 'real') return runnerToon(L);
  const b = new B(uid(L, 'r'));
  const skin = L.skin, sh = L.shirt, acc = L.accent;
  const fwd = { hip: [32, 50.5], knee: [44.6, 59.6], ankle: [40, 76.4], foot: 6 };
  const bck = { hip: [30, 50.5], knee: [26.4, 65.2], ankle: [14.2, 72], foot: 98 };
  const p = L.pose === 1; const near = p ? bck : fwd, far = p ? fwd : bck;
  const armF = { s: [37.8, 29.4], e: [44.4, 37.8], h: [50.8, 32.2] }, armB = { s: [34, 29.4], e: [27.4, 37.8], h: [21.4, 43.6] };
  const nearArm = p ? armB : armF, farArm = p ? armF : armB;
  const shoe = (a: P, ang: number, dark: boolean) => {
    const up = b.grad([[0, dark ? shade(acc, -0.1) : shade(acc, 0.22)], [1, dark ? shade(acc, -0.5) : shade(acc, -0.28)]], 0, -6, 0, 3);
    const mid = b.grad([[0, '#FFFFFF'], [1, dark ? '#A9AEB6' : '#D4D8DE']], 0, 3, 0, 5.6);
    return `<g transform="translate(${a[0]} ${a[1]}) rotate(${ang}) scale(.88)">
      <path d="M-2.6 -2.4 C-2 -6.2 3.4 -7.4 8.2 -4 L13.8 0 C15.2 1.2 14.8 3.4 13 3.4 L-2.6 3.4 Z" fill="${up}"/>
      <path d="M-2.6 -2.4 C-2.2 -4.4 -0.4 -5.6 1.4 -5.8 L1.4 3.4 L-2.6 3.4 Z" fill="#000" opacity=".16"/>
      <path d="M3 -5.6 C5.6 -6 7.8 -5.2 9.4 -3.8 L6.2 -2.2 Z" fill="#fff" opacity=".25"/>
      <path d="M0.6 -0.6 C4 -3 8.6 -2.4 12.4 1.4" stroke="#fff" stroke-width="1.5" stroke-linecap="round" fill="none" opacity=".95"/>
      <path d="M3 -4 L5.4 -1.6 M5 -4.8 L7.6 -2.4 M7 -4.6 L9.4 -2.8" stroke="#fff" stroke-width=".55" stroke-linecap="round" opacity=".9"/>
      <rect x="-3.2" y="3" width="18.6" height="2.8" rx="1.4" fill="${mid}"/>
      <rect x="2.6" y="3.7" width="6" height="1.3" rx=".65" fill="${dark ? shade(acc, -0.2) : acc}" opacity=".85"/>
      <rect x="-3.2" y="5" width="18.6" height=".8" rx=".4" fill="#000" opacity=".18"/></g>`;
  };
  const leg = (g: typeof fwd, dark: boolean) => {
    const sk = dark ? shade(skin, -0.2) : skin, shorts = dark ? shade(SHORTS, 0.05) : shade(SHORTS, 0.1);
    const mid = lerp(g.knee, g.ankle, 0.34), sockS = lerp(g.knee, g.ankle, 0.72);
    return `${b.taper(g.hip, g.knee, 4.9, 3.6, sk)}${b.taper(g.knee, mid, 3.4, 3.5, sk)}${b.taper(mid, g.ankle, 3.5, 2.1, sk)}
      <ellipse cx="${f2(g.knee[0] + 0.8)}" cy="${f2(g.knee[1] - 0.6)}" rx="1.5" ry="1.9" fill="#fff" opacity="${dark ? 0.06 : 0.12}"/>
      ${line(lerp(g.hip, g.knee, 0.2), lerp(g.hip, g.knee, 0.8), 1.5, '#fff', dark ? 0.05 : 0.13)}
      ${b.taper(g.hip, lerp(g.hip, g.knee, 0.66), 5.7, 5.1, shorts, 0.22, 0.34)}
      ${band(g.hip, g.knee, 0.62, 5.1, shade(shorts, -0.35), 1)}${band(g.hip, g.knee, 0.5, 5.2, acc, 1.1)}
      ${b.taper(sockS, g.ankle, 2.7, 2.5, '#F6F7F9', 0.0, 0.2)}${band(g.knee, g.ankle, 0.7, 2.8, acc, 1)}
      ${shoe(g.ankle, g.foot, dark)}`;
  };
  const arm = (a: { s: P; e: P; h: P }, dark: boolean) => {
    const sk = dark ? shade(skin, -0.2) : skin, sl = dark ? shade(sh, -0.22) : sh;
    const slE = lerp(a.s, a.e, 0.56);
    return `${b.taper(a.s, a.e, 3.0, 2.4, sk)}${b.taper(a.e, a.h, 2.4, 1.7, sk)}
      ${line(lerp(a.s, a.e, 0.62), lerp(a.s, a.e, 0.9), 1, '#fff', dark ? 0.04 : 0.14)}
      ${b.taper(a.s, slE, 3.8, 3.4, sl, 0.2, 0.28)}${band(a.s, a.e, 0.56, 3.5, shade(sl, -0.3), 0.9)}
      <circle cx="${a.h[0]}" cy="${a.h[1]}" r="2.1" fill="${b.rad([[0, shade(sk, 0.15)], [1, shade(sk, -0.2)]], a.h[0] + 0.6, a.h[1] - 0.6, 2.6)}"/>
      <path d="M${a.h[0] + 0.4} ${a.h[1] - 1.8} q1.4 -0.2 1.7 0.8" stroke="${shade(sk, -0.35)}" stroke-width=".4" fill="none"/>`;
  };
  const metal = L.tier != null ? METAL[Math.max(0, Math.min(6, L.tier))] : null;
  const wrist = lerp(nearArm.e, nearArm.h, 0.78);
  const torsoG = b.grad([[0, shade(sh, -0.3)], [0.45, sh], [1, shade(sh, 0.12)]], 27, 40, 43.6, 36);
  const streak = [28, 40, 52].map((y, i) => `<line x1="${2 + i * 3}" y1="${y + i * 4}" x2="${12 + i * 2}" y2="${y + i * 4}" stroke="#fff" stroke-opacity=".12" stroke-width="1" stroke-linecap="round"/>`).join('');
  const shadow = b.rad([[0, '#000', 0.55], [1, '#000', 0]], 29, 86, 22);
  return wrap(b, '0 0 64 92', 64, 92, `
    <ellipse cx="29" cy="85.6" rx="22" ry="3" fill="${shadow}"/>${L.pose != null ? streak : ''}
    ${leg(far, true)}${arm(farArm, true)}
    <path d="M29.4 25.2 C35.4 22.8 42.8 25 43.6 31 C44.2 37.6 41.2 43.6 39.2 51.2 L27.2 51.8 C26.4 43.6 26.8 32.4 29.4 25.2 Z" fill="${torsoG}"/>
    <path d="M29.4 25.2 C26.8 32.4 26.4 43.6 27.2 51.8 L30.6 51.6 C29.8 42.4 30.6 33 33.2 26.4 Z" fill="#000" opacity=".14"/>
    <path d="M36 32 C38.8 34.2 41.6 34 43.6 32.4" stroke="#000" stroke-opacity=".13" stroke-width="1.5" fill="none" stroke-linecap="round"/>
    <path d="M30.6 38 C34 39.6 37 39.2 39.6 38" stroke="#000" stroke-opacity=".11" stroke-width="1.2" fill="none" stroke-linecap="round"/>
    <path d="M29.8 44.8 C33 46.2 36.4 46 38.8 45" stroke="#000" stroke-opacity=".09" stroke-width="1.1" fill="none" stroke-linecap="round"/>
    <path d="M41.8 30.8 C42.4 37.6 40.6 43.6 38.8 50.8" stroke="${acc}" stroke-width="1.7" fill="none" stroke-linecap="round"/>
    <path d="M33.4 24.4 C35.6 27.4 39 27.4 40.6 24.8" stroke="${shade(sh, -0.4)}" stroke-width="1.1" fill="none" stroke-linecap="round"/>
    <path d="M36.6 33.6 l2.2 -1.2 l1.1 1.8 l-2.2 1.2 Z" fill="${acc}" opacity=".95"/>
    <path d="M27 49.4 L39.6 48.6 L40.2 53.2 L27 53.8 Z" fill="${b.grad([[0, shade(SHORTS, 0.2)], [1, SHORTS]], 27, 49, 27, 54)}"/>
    <path d="M27 49.4 L39.6 48.6 L39.7 50.2 L27 51 Z" fill="${acc}"/><path d="M33 50.4 q1.6 1.8 0.6 3.4" stroke="#fff" stroke-opacity=".8" stroke-width=".4" fill="none"/>
    ${head(b, L, 36.6, 14)}
    ${leg(near, false)}
    ${arm(nearArm, false)}${metal ? band(nearArm.s, nearArm.e, 0.74, 3, metal, 1.8) : ''}
    <rect x="${f2(wrist[0] - 2.4)}" y="${f2(wrist[1] - 1.9)}" width="4.8" height="3.8" rx="1.2" fill="#14171B" transform="rotate(${Math.round((Math.atan2(nearArm.h[1] - nearArm.e[1], nearArm.h[0] - nearArm.e[0]) * 180) / Math.PI)} ${f2(wrist[0])} ${f2(wrist[1])})"/>
    <circle cx="${f2(wrist[0])}" cy="${f2(wrist[1])}" r="1.1" fill="#7FD3FF"/><circle cx="${f2(wrist[0] - 0.3)}" cy="${f2(wrist[1] - 0.3)}" r=".35" fill="#fff"/>
  `);
}

// ---------- ciclista ----------
export function bikeSvg(L: Look): string {
  const b = new B(uid(L, 'b'));
  const skin = L.skin, sh = L.shirt, acc = L.accent, ang = L.wheel || 0;
  const frameG = (x1: number, y1: number, x2: number, y2: number) => b.grad([[0, shade(acc, 0.3)], [0.5, acc], [1, shade(acc, -0.4)]], x1, y1, x2, y2);
  const wheel = (cx: number, cy: number) => {
    let sp = ''; for (let i = 0; i < 18; i++) { const a = ((i * 20 + ang) * Math.PI) / 180; sp += `<line x1="${cx}" y1="${cy}" x2="${f2(cx + 13.2 * Math.cos(a))}" y2="${f2(cy + 13.2 * Math.sin(a))}" stroke="#B9BFC7" stroke-width=".32" stroke-opacity=".85"/>`; }
    let tread = ''; for (let i = 0; i < 28; i++) { const a = ((i * 12.857 + ang) * Math.PI) / 180; tread += `<circle cx="${f2(cx + 15.6 * Math.cos(a))}" cy="${f2(cy + 15.6 * Math.sin(a))}" r=".35" fill="#2E3238"/>`; }
    return `<circle cx="${cx}" cy="${cy}" r="15.6" fill="none" stroke="#0E1013" stroke-width="3"/>${tread}<circle cx="${cx}" cy="${cy}" r="14" fill="none" stroke="#C9CED6" stroke-width="1.1"/><circle cx="${cx}" cy="${cy}" r="13.6" fill="none" stroke="#6C737C" stroke-width=".4"/>${sp}<circle cx="${cx}" cy="${cy}" r="2.2" fill="#D6DADF"/><circle cx="${cx}" cy="${cy}" r="1" fill="#555B63"/>`;
  };
  const W1 = [20, 55.5], W2 = [73, 55.5], BB = [43.5, 55.5], ST = [37.4, 36.4], HT = [63.4, 35.6], HD = [62.4, 30.4];
  const p = L.pose === 1; const cA = p ? [47, 61] : [40, 50], cB = p ? [40, 50] : [47, 61];
  const hip = [38.2, 34], sho = [55.6, 23.6], hand = [65, 31], elbow = [61.4, 28];
  const bibs = '#14171D';
  const legF = (pedal: P, dark: boolean) => {
    const up = pedal[1] < 55; const knee: P = up ? [49.4, 39.6] : [52.6, 44]; const sk = dark ? shade(skin, -0.2) : skin;
    return `${b.taper(hip, knee, 5.2, 3.7, sk)}${b.taper(knee, pedal, 3.5, 2.2, sk)}
      ${b.taper(hip, lerp(hip, knee, 0.62), 6, 5.4, dark ? shade(bibs, 0.04) : shade(bibs, 0.1), 0.22, 0.3)}${band(hip, knee, 0.5, 5.4, acc, 1.2)}
      ${b.taper(lerp(knee, pedal, 0.72), pedal, 2.6, 2.4, '#F6F7F9', 0, 0.2)}
      <path d="M${pedal[0] - 3.4} ${pedal[1] - 1.8} h8.4 c1.4 0 2 1 1.6 2.2 h-10 Z" fill="${dark ? shade(acc, -0.35) : acc}"/><path d="M${pedal[0] - 3.4} ${pedal[1] - 0.8} h10" stroke="#fff" stroke-width=".7" stroke-opacity=".8"/><rect x="${pedal[0] - 3.8}" y="${pedal[1] + 0.2}" width="10.4" height="1.8" rx=".9" fill="#1A1D22"/>`;
  };
  const jerseyG = b.grad([[0, shade(sh, -0.3)], [0.5, sh], [1, shade(sh, 0.1)]], 37, 30, 58, 24);
  const metal = L.tier != null ? METAL[Math.max(0, Math.min(6, L.tier))] : null;
  const shadow = b.rad([[0, '#000', 0.55], [1, '#000', 0]], 47, 71, 42);
  return wrap(b, L.style === 'real' ? '0 0 94 74' : '0 -10 94 84', 94, L.style === 'real' ? 74 : 84, `
    <ellipse cx="47" cy="71" rx="42" ry="3" fill="${shadow}"/>
    ${wheel(W1[0], W1[1])}${wheel(W2[0], W2[1])}
    ${line(W1, BB, 2.1, frameG(20, 55, 43, 56) as any)}${line(W1, ST, 2.1, '#000', 0)}
    <g stroke-linecap="round" fill="none">
      <path d="M${W1[0]} ${W1[1]} L${BB[0]} ${BB[1]}" stroke="${frameG(20, 54, 44, 57)}" stroke-width="2.2"/><path d="M${W1[0]} ${W1[1]} L${ST[0]} ${ST[1]}" stroke="${frameG(20, 56, 38, 36)}" stroke-width="2.2"/>
      <path d="M${BB[0]} ${BB[1]} L${ST[0]} ${ST[1]}" stroke="${frameG(44, 56, 37, 36)}" stroke-width="2.7"/><path d="M${ST[0]} ${ST[1]} L${HT[0]} ${HT[1]}" stroke="${frameG(37, 36, 63, 35)}" stroke-width="2.5"/>
      <path d="M${BB[0]} ${BB[1]} L${HT[0]} ${HT[1]}" stroke="${frameG(43, 56, 63, 35)}" stroke-width="3.4"/><path d="M${HT[0]} ${HT[1]} L${W2[0]} ${W2[1]}" stroke="#2A2E35" stroke-width="2.2"/><path d="M${HT[0]} ${HT[1]} L${HD[0]} ${HD[1]}" stroke="#2A2E35" stroke-width="2.6"/>
      <path d="M${HD[0]} ${HD[1]} L67.6 30.8 C69 31.2 69.6 32.8 68.6 34" stroke="#15181C" stroke-width="2.2"/>
      <path d="M${ST[0]} ${ST[1]} L34 34.8" stroke="#9AA1AA" stroke-width="1.6"/><path d="M31.4 34 H40.6" stroke="#15181C" stroke-width="2.8"/>
    </g>
    <path d="M44.6 41 h4.4 v1.6 h-4.4 Z" fill="${shade(acc, 0.3)}" opacity=".0"/>
    <rect x="47" y="45" width="2.6" height="7.4" rx="1.2" fill="#F2F4F6" transform="rotate(32 48 48)"/><rect x="47" y="45" width="2.6" height="2" rx="1" fill="${acc}" transform="rotate(32 48 48)"/>
    <circle cx="${BB[0]}" cy="${BB[1]}" r="4.2" fill="none" stroke="#B2B8C0" stroke-width="1.1"/><circle cx="${BB[0]}" cy="${BB[1]}" r="2.8" fill="none" stroke="#6C737C" stroke-width=".5"/>
    <path d="M${W1[0]} ${W1[1] - 1.5} L${BB[0]} ${BB[1] - 4.2}" stroke="#4C5159" stroke-width=".6"/><path d="M${W1[0]} ${W1[1] + 1.5} L${BB[0]} ${BB[1] + 4.2}" stroke="#4C5159" stroke-width=".6"/>
    ${line(BB, cB, 1.8, '#A4ABB4')}${legF(cB, true)}
    <path d="M36.6 30.4 C37.4 28 40.4 27.4 43 28.6 L50.2 22.6 C53.4 20.4 57.6 20.8 59.4 23.6 L57.6 27 L51 27.8 L45.4 33.4 C42.6 35.8 38.8 36.2 36.6 34.2 Z" fill="${jerseyG}"/>
    <path d="M44 29 C47 26.6 50 24.6 53 23" stroke="#000" stroke-opacity=".12" stroke-width="1.2" fill="none"/><path d="M40 31.4 C43 31.6 46 30.6 48.4 28.6" stroke="#000" stroke-opacity=".1" stroke-width="1" fill="none"/>
    <path d="M52 23.4 C54.4 22.4 56.6 23 57.6 24.6" stroke="${acc}" stroke-width="1.6" fill="none" stroke-linecap="round"/><path d="M45 28.6 C47.6 31 47 34 45 35" stroke="${acc}" stroke-width="1.4" fill="none" stroke-linecap="round" opacity=".9"/>
    <path d="M36.6 30.4 C37.4 28.6 40 27.8 42.6 28.6 C44.2 29.6 45.4 31.2 45.4 33.4 C42.6 35.8 38.8 36.2 36.6 34.2 Z" fill="${bibs}"/>
    ${b.taper(sho, elbow, 2.9, 2.4, skin)}${b.taper(elbow, hand, 2.3, 1.7, skin)}${b.taper(sho, lerp(sho, elbow, 0.58), 3.6, 3.3, sh, 0.2, 0.3)}
    <ellipse cx="${hand[0]}" cy="${hand[1]}" rx="2.6" ry="2.2" fill="#14171B"/><path d="M${hand[0] - 1} ${hand[1] - 1} h2" stroke="#fff" stroke-opacity=".3" stroke-width=".5"/>
    ${metal ? band(sho, elbow, 0.74, 3, metal, 1.8) : ''}
    ${L.style === 'real' ? head(b, { ...L, head: 'nada' }, 63, 11.4, L.helmet || acc) : head(b, { ...L, head: 'bici' }, 61.8, 13.2, undefined, 1.6)}
    ${line(BB, cA, 1.8, '#A4ABB4')}${legF(cA, false)}
  `);
}

// ---------- motorista ----------
export function motoSvg(L: Look): string {
  const b = new B(uid(L, 'm'));
  const skin = L.skin, sh = L.shirt, body = L.motoColor || '#0A0A0A', hel = L.helmet || '#E5192B', ang = L.wheel || 0;
  const dkBody = body === '#0A0A0A';
  const bodyG = b.grad([[0, shade(body, dkBody ? 0.38 : 0.3)], [0.5, body], [1, shade(body, dkBody ? 0.0 : -0.4)]], 70, 22, 70, 42);
  const wheel = (cx: number, cy: number) => {
    let sp = ''; for (let i = 0; i < 5; i++) { const a = ((i * 72 + ang) * Math.PI) / 180, a2 = a + 0.28; sp += `<path d="M${cx} ${cy} L${f2(cx + 11 * Math.cos(a))} ${f2(cy + 11 * Math.sin(a))} L${f2(cx + 11 * Math.cos(a2))} ${f2(cy + 11 * Math.sin(a2))} Z" fill="#9BA2AA"/>`; }
    return `<circle cx="${cx}" cy="${cy}" r="15.4" fill="#0D0F11"/><circle cx="${cx}" cy="${cy}" r="14" fill="none" stroke="#24272B" stroke-width="1"/><circle cx="${cx}" cy="${cy}" r="11.8" fill="#16181B"/><circle cx="${cx}" cy="${cy}" r="11.4" fill="none" stroke="#C3C9D0" stroke-width="1.3"/>${sp}<circle cx="${cx}" cy="${cy}" r="8.4" fill="none" stroke="#7E858D" stroke-width="1.4"/><circle cx="${cx}" cy="${cy}" r="8.4" fill="none" stroke="#D3D8DE" stroke-width=".4"/><circle cx="${cx}" cy="${cy}" r="2.6" fill="#D3D8DE"/><circle cx="${cx}" cy="${cy}" r="1.2" fill="#444A51"/>`;
  };
  const hip = [45, 31.4], shoulder = [66.4, 20.4], hand = [87.6, 27.4], elbow = [77.6, 25.4], knee = [62, 38], foot = [54, 52.6];
  const jacketG = b.grad([[0, shade(sh, -0.32)], [0.5, sh], [1, shade(sh, 0.12)]], 46, 32, 70, 14);
  const pants = '#1B212B';
  const metal = L.tier != null ? METAL[Math.max(0, Math.min(6, L.tier))] : null;
  const shadow = b.rad([[0, '#000', 0.6], [1, '#000', 0]], 62, 71, 54);
  return wrap(b, L.style === 'real' ? '0 0 124 74' : '0 -10 124 84', 124, L.style === 'real' ? 74 : 84, `
    <ellipse cx="62" cy="71" rx="54" ry="3" fill="${shadow}"/>
    ${wheel(24, 56)}${wheel(99, 56)}
    <path d="M99 56 L86.4 29" stroke="#1B1D21" stroke-width="4" stroke-linecap="round"/><path d="M99 56 L87.8 31.6" stroke="${b.grad([[0, '#EEF1F4'], [1, '#8B929A']], 90, 40, 96, 48)}" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M94.6 46 L90.6 37" stroke="#D0A53A" stroke-width="1.2" stroke-dasharray="1 .8"/>
    <path d="M24 56 L54 52.6" stroke="#23262A" stroke-width="4.6" stroke-linecap="round"/><path d="M24 55 L54 51.6" stroke="#8D949C" stroke-width="1" stroke-linecap="round"/>
    <path d="M50 44 L35 35" stroke="#C9CED4" stroke-width="2.4" stroke-linecap="round"/><path d="M47 42.4 L38 37" stroke="#D0A53A" stroke-width="3" stroke-dasharray="1.1 .9"/><circle cx="35" cy="34.6" r="2" fill="#2A2E33"/>
    <path d="M54 59 C42 60 26 62 14.5 63.2" stroke="${b.grad([[0, '#EEF1F4'], [0.5, '#9AA1A9'], [1, '#4C5259']], 14, 62, 54, 59)}" stroke-width="4.6" stroke-linecap="round"/><path d="M54 57.4 C42 58.4 26 60.4 15 61.6" stroke="#fff" stroke-opacity=".4" stroke-width=".7" stroke-linecap="round"/><ellipse cx="13.6" cy="63.4" rx="2.4" ry="2.6" fill="#16181B"/>
    <rect x="46" y="42" width="23" height="17" rx="3.5" fill="${b.grad([[0, '#434950'], [1, '#1B1E22']], 46, 42, 69, 59)}"/>
    <rect x="49" y="44.2" width="17" height="2.6" rx="1.2" fill="#5A6169"/><rect x="49" y="48.6" width="17" height="2.6" rx="1.2" fill="#5A6169"/><rect x="49" y="53" width="11" height="2.6" rx="1.2" fill="#5A6169"/><circle cx="62" cy="55" r="2.4" fill="#2A2E33" stroke="#7B828A" stroke-width=".5"/>
    <path d="M68 41 C75 38 81 34 87 30.4" stroke="#1D2024" stroke-width="3.2" stroke-linecap="round" fill="none"/>
    <path d="M97 41.6 C101 38.4 108 41 110 49.6 L101.4 49 C99 46.4 97 44 97 41.6 Z" fill="${bodyG}"/><path d="M97.4 41.8 C101 39.2 106 41 108 46" stroke="#fff" stroke-opacity=".3" stroke-width=".7" fill="none"/>
    <path d="M10 31.6 C14 28.4 28 28.6 36 30.4 L51 32.4 L49 36.6 L30 37.4 C22 37.2 14 35.4 10 31.6 Z" fill="${bodyG}"/>
    <path d="M10.6 31.4 C16 29.2 28 29.4 40 31.4" stroke="#fff" stroke-opacity=".3" stroke-width=".8" fill="none"/><rect x="9.8" y="30.4" width="3" height="2.2" rx=".8" fill="#E9402B"/>
    <path d="M27 30.6 C36 28.8 46.6 29.4 57 31.8 L55 36 C46.4 37.2 34 36.8 26.4 35.4 Z" fill="${b.grad([[0, '#2E3238'], [1, '#0B0C0E']], 40, 29, 40, 37)}"/><path d="M30 31 C38 30 46 30.6 54 32.4" stroke="#fff" stroke-opacity=".12" stroke-width=".7" fill="none"/>
    <path d="M52.6 30.4 C59 23.6 76.4 23.8 87.4 27.8 C90.4 29 90.8 32.6 88.8 34.8 C80.8 38.2 66 39.4 55 38 Z" fill="${bodyG}"/>
    <path d="M56 28.8 C62 25.2 76 25.2 85.8 28.2" stroke="#fff" stroke-opacity=".4" stroke-width="1" fill="none" stroke-linecap="round"/><path d="M57 37.4 C67 38.8 80 37.4 88.6 34.4 L89 36.4 C80.6 40.6 66 41 55.6 39.4 Z" fill="#000" opacity=".3"/>
    <rect x="66" y="28.4" width="7" height="2.2" rx="1.1" fill="${L.accent}" opacity=".95"/>
    <ellipse cx="91.8" cy="32.4" rx="3.6" ry="4" fill="#EEF3F7"/><ellipse cx="92.6" cy="32.4" rx="1.9" ry="2.6" fill="#FFE9A8"/><ellipse cx="92" cy="31" rx=".9" ry="1.2" fill="#fff"/>
    <path d="M86.4 26.6 C88.4 20.6 94.6 20.8 96.6 25.6 L90 27.6 Z" fill="#9BBBD3" opacity=".55"/>
    <path d="M80 26.6 L89 27.2" stroke="#15181C" stroke-width="2.6" stroke-linecap="round"/><path d="M84.6 25.6 L90.6 20" stroke="#15181C" stroke-width="1" stroke-linecap="round"/><ellipse cx="91.2" cy="19.8" rx="2.4" ry="1.5" fill="#1B1E22"/>
    ${b.taper(hip, knee, 5.4, 3.8, pants, 0.22, 0.3)}${b.taper(knee, foot, 3.8, 2.8, pants, 0.2, 0.3)}
    <path d="M${knee[0] - 2.2} ${knee[1] - 3} q3 -0.6 4.6 1.2" stroke="${L.accent}" stroke-width="1.2" fill="none" stroke-linecap="round"/>
    <path d="M${foot[0] - 4.4} ${foot[1] - 3} h10.2 c1.9 0 2.8 1.4 2.6 3.2 h-13.6 Z" fill="${b.grad([[0, '#2B3038'], [1, '#0F1114']], foot[0], foot[1] - 3, foot[0], foot[1] + 1)}"/><rect x="${foot[0] - 4.8}" y="${foot[1] + 0.2}" width="14.8" height="2.4" rx="1.2" fill="#2C3138"/><path d="M${foot[0] - 2} ${foot[1] - 1.4} h6" stroke="#fff" stroke-opacity=".22" stroke-width=".6"/>
    <path d="M${hip[0] - 5} ${hip[1] + 1.4} C${hip[0] - 1} ${hip[1] - 6} ${shoulder[0] - 9} ${shoulder[1] + 1.4} ${shoulder[0] - 4.6} ${shoulder[1] - 4.6} C${shoulder[0]} ${shoulder[1] - 8.4} ${shoulder[0] + 7.8} ${shoulder[1] - 6} ${shoulder[0] + 8.4} ${shoulder[1] - 1} C${shoulder[0] + 7.8} ${shoulder[1] + 4.6} ${shoulder[0] + 2.6} ${shoulder[1] + 10} ${hip[0] + 9} ${hip[1] + 5.4} Z" fill="${jacketG}"/>
    <path d="M${hip[0] + 4} ${hip[1] + 0.4} C${hip[0] + 12} ${hip[1] - 7} ${shoulder[0] - 4} ${shoulder[1] + 0.4} ${shoulder[0] + 3} ${shoulder[1] - 3.4}" stroke="${L.accent}" stroke-width="1.8" fill="none" stroke-linecap="round"/>
    <path d="M${hip[0] + 8} ${hip[1] + 3} C${hip[0] + 14} ${hip[1] - 2} ${shoulder[0] - 6} ${shoulder[1] + 4} ${shoulder[0]} ${shoulder[1] + 3.4}" stroke="#000" stroke-opacity=".16" stroke-width="1.2" fill="none"/>
    <path d="M${shoulder[0] - 3.6} ${shoulder[1] - 5.6} q3.6 -2 6 0.4" stroke="#000" stroke-opacity=".3" stroke-width="1.4" fill="none" stroke-linecap="round"/>
    ${b.taper(shoulder, elbow, 3.6, 2.9, sh, 0.2, 0.3)}${b.taper(elbow, hand, 2.9, 2.5, sh, 0.2, 0.3)}${band(elbow, hand, 0.8, 3, shade(sh, -0.35), 1)}
    ${metal ? band(shoulder, elbow, 0.5, 3.6, metal, 1.9) : ''}
    <ellipse cx="${hand[0]}" cy="${hand[1]}" rx="3.4" ry="2.9" fill="${b.grad([[0, '#2B3038'], [1, '#0E1013']], hand[0], hand[1] - 3, hand[0], hand[1] + 3)}"/><path d="M${hand[0] - 1.6} ${hand[1] - 1.4} h3" stroke="#fff" stroke-opacity=".3" stroke-width=".6"/>
    ${L.style === 'real' ? head(b, { ...L, head: 'nada' }, 74.4, 12.4, hel) : head(b, { ...L, head: 'nada' }, 72, 12.4, hel, 1.5)}
  `);
}

// ---------- corredor estilo clásico (cabeza grande, formas redondeadas y brillantes) ----------
function runnerToon(L: Look): string {
  const b = new B(uid(L, 't'));
  const skin = L.skin, sh = L.shirt, acc = L.accent, GREY = '#9AA1AA';
  const fwd = { hip: [34, 57.4], knee: [45.4, 65.4], ankle: [41.4, 78], foot: 5 };
  const bck = { hip: [31, 57.4], knee: [27.4, 67.2], ankle: [15.6, 72.8], foot: 100 };
  const p = L.pose === 1; const near = p ? bck : fwd, far = p ? fwd : bck;
  const armF = { s: [40.4, 36.6], e: [46.6, 44.4], h: [51.6, 38.6] }, armB = { s: [33.6, 36.6], e: [27.6, 44], h: [22.4, 48.8] };
  const nearArm = p ? armB : armF, farArm = p ? armF : armB;
  const shoe = (a: P, ang: number, dark: boolean) => {
    const up = b.grad([[0, dark ? shade(acc, -0.1) : shade(acc, 0.25)], [1, dark ? shade(acc, -0.5) : shade(acc, -0.3)]], 0, -6, 0, 3);
    const mid = b.grad([[0, '#FFFFFF'], [1, dark ? '#A9AEB6' : '#D4D8DE']], 0, 3, 0, 5.6);
    return `<g transform="translate(${a[0]} ${a[1]}) rotate(${ang}) scale(1.02)">
      <path d="M-2.8 -2.8 C-2.2 -7 3.4 -8.4 8.4 -4.4 L14.2 0 C15.8 1.2 15.4 3.6 13.4 3.6 L-2.8 3.6 Z" fill="${up}"/>
      <path d="M-2.8 -2.8 C-2.4 -5 -0.4 -6.4 1.6 -6.6 L1.6 3.6 L-2.8 3.6 Z" fill="#000" opacity=".16"/>
      <path d="M3.2 -6.4 C6 -6.8 8.2 -5.8 9.8 -4.2 L6.4 -2.4 Z" fill="#fff" opacity=".3"/>
      <path d="M0.6 -0.8 C4.2 -3.4 9 -2.8 13 1.4" stroke="#fff" stroke-width="1.7" stroke-linecap="round" fill="none"/>
      <path d="M3 -4.4 L5.6 -1.8 M5.2 -5.4 L7.9 -2.7 M7.4 -5.2 L9.8 -3.1" stroke="#fff" stroke-width=".6" stroke-linecap="round" opacity=".9"/>
      <rect x="-3.4" y="3.2" width="19.4" height="3" rx="1.5" fill="${mid}"/><rect x="2.8" y="3.9" width="6.4" height="1.4" rx=".7" fill="${dark ? shade(acc, -0.2) : acc}" opacity=".85"/><rect x="-3.4" y="5.3" width="19.4" height=".9" rx=".4" fill="#000" opacity=".18"/></g>`;
  };
  const leg = (g: typeof fwd, dark: boolean) => {
    const sk = dark ? shade(skin, -0.2) : skin, shorts = dark ? shade(GREY, -0.22) : GREY;
    const mid = lerp(g.knee, g.ankle, 0.36), sockS = lerp(g.knee, g.ankle, 0.66);
    return `${b.taper(g.hip, g.knee, 5.6, 4.3, sk)}${b.taper(g.knee, mid, 4.1, 4.2, sk)}${b.taper(mid, g.ankle, 4.2, 2.6, sk)}
      <ellipse cx="${f2(g.knee[0] + 0.9)}" cy="${f2(g.knee[1] - 0.8)}" rx="1.7" ry="2.1" fill="#fff" opacity="${dark ? 0.06 : 0.14}"/>
      ${b.taper(g.hip, lerp(g.hip, g.knee, 0.7), 6.6, 6, shorts, 0.24, 0.32)}${band(g.hip, g.knee, 0.66, 6, shade(shorts, -0.3), 1)}${band(g.hip, g.knee, 0.52, 6.1, acc, 1.2)}
      ${b.taper(sockS, g.ankle, 3.2, 3, '#F8F9FB', 0, 0.2)}${band(g.knee, g.ankle, 0.66, 3.3, acc, 1.1)}
      ${shoe(g.ankle, g.foot, dark)}`;
  };
  const arm = (a: { s: P; e: P; h: P }, dark: boolean) => {
    const sk = dark ? shade(skin, -0.2) : skin, sl = dark ? shade(sh, -0.22) : sh; const slE = lerp(a.s, a.e, 0.58);
    return `${b.taper(a.s, a.e, 3.6, 2.9, sk)}${b.taper(a.e, a.h, 2.9, 2.2, sk)}${b.taper(a.s, slE, 4.5, 4, sl, 0.22, 0.3)}${band(a.s, a.e, 0.58, 4.2, shade(sl, -0.3), 1)}
      <circle cx="${a.h[0]}" cy="${a.h[1]}" r="2.8" fill="${b.rad([[0, shade(sk, 0.2)], [1, shade(sk, -0.22)]], a.h[0] + 0.7, a.h[1] - 0.7, 3.4)}"/><path d="M${a.h[0] - 1} ${a.h[1] - 1} q1.8 -.8 2.4 .8" stroke="${shade(sk, -0.4)}" stroke-width=".45" fill="none"/>`;
  };
  const metal = L.tier != null ? METAL[Math.max(0, Math.min(6, L.tier))] : null;
  const torsoG = b.grad([[0, shade(sh, -0.3)], [0.5, sh], [1, shade(sh, 0.14)]], 28, 46, 45, 40);
  const wr = lerp(nearArm.e, nearArm.h, 0.78); const wa = Math.round((Math.atan2(nearArm.h[1] - nearArm.e[1], nearArm.h[0] - nearArm.e[0]) * 180) / Math.PI);
  const shadow = b.rad([[0, '#000', 0.6], [1, '#000', 0]], 30, 86.4, 24);
  return wrap(b, '0 0 64 92', 64, 92, `
    <ellipse cx="30" cy="86.2" rx="24" ry="3.2" fill="${shadow}"/>
    ${leg(far, true)}${arm(farArm, true)}
    <path d="M29.6 34.4 C35.6 31.8 44.4 34 45 39.6 C45.6 46 43 51.6 41 58 L28.4 58.6 C27.6 51 28 41.4 29.6 34.4 Z" fill="${torsoG}"/>
    <path d="M29.6 34.4 C27.8 41.4 27.6 51 28.4 58.6 L32 58.4 C31 49.6 31.8 41 34 35.4 Z" fill="#000" opacity=".15"/>
    <path d="M36 42 C39 44 42 43.8 45 42" stroke="#000" stroke-opacity=".13" stroke-width="1.6" fill="none" stroke-linecap="round"/><path d="M30.6 48.4 C34 50 38 49.6 40.6 48.4" stroke="#000" stroke-opacity=".1" stroke-width="1.3" fill="none" stroke-linecap="round"/>
    <path d="M43.4 40.4 C44 46.6 42.2 52.4 40.4 57.4" stroke="${acc}" stroke-width="2" fill="none" stroke-linecap="round"/>
    <path d="M33.2 33.8 C35.6 37.4 39.6 37.4 41.4 34.2" stroke="${shade(sh, -0.45)}" stroke-width="1.3" fill="none" stroke-linecap="round"/>
    <path d="M36.2 43.2 l2.6 -1.4 l1.3 2.1 l-2.6 1.4 Z" fill="${acc}"/>
    <path d="M27.8 56.4 L41.6 55.6 L42.2 60.2 L27.8 60.8 Z" fill="${b.grad([[0, shade(GREY, 0.2)], [1, GREY]], 28, 56, 28, 61)}"/><path d="M27.8 56.4 L41.6 55.6 L41.7 57.2 L27.8 58 Z" fill="${acc}"/>
    ${head(b, L, 35.4, 19.6, undefined, 1.72)}
    ${leg(near, false)}
    ${arm(nearArm, false)}${metal ? band(nearArm.s, nearArm.e, 0.78, 3.6, metal, 2) : ''}
    <rect x="${f2(wr[0] - 2.8)}" y="${f2(wr[1] - 2.2)}" width="5.6" height="4.4" rx="1.4" fill="#14171B" transform="rotate(${wa} ${f2(wr[0])} ${f2(wr[1])})"/><circle cx="${f2(wr[0])}" cy="${f2(wr[1])}" r="1.3" fill="#7FD3FF"/><circle cx="${f2(wr[0] - 0.4)}" cy="${f2(wr[1] - 0.4)}" r=".4" fill="#fff"/>
  `);
}
