// Insignias de rango en SVG. Colores: bronce, plata, oro, azul claro, morado, rubí y dorado legendario (con corona, alas y rayos).
import React from 'react';
import { SvgXml } from 'react-native-svg';
import type { Deporte } from './rangos';

let SEQ = 0;
// [claro, medio, oscuro]
const COL: [string, string, string][] = [
  ['#F6BE8A', '#C97B3A', '#6A3510'], // bronce
  ['#FFFFFF', '#C3CAD5', '#6B7482'], // plata
  ['#FFEE9A', '#F0B41A', '#9C5F02'], // oro
  ['#E3F7FF', '#5FCBF7', '#17699F'], // azul claro
  ['#EBDAFF', '#A664F7', '#4F1C8A'], // morado
  ['#FFCACA', '#EA474C', '#7F0E16'], // rubí
  ['#FFFBD0', '#FFC72E', '#A85F00'], // dorado legendario
];

const star = (cx: number, cy: number, r: number) => Array.from({ length: 10 }, (_, i) => { const a = (Math.PI / 5) * i - Math.PI / 2, d = i % 2 ? r * 0.42 : r; return `${(cx + d * Math.cos(a)).toFixed(1)},${(cy + d * Math.sin(a)).toFixed(1)}`; }).join(' ');

function glyph(kind: Deporte, c: string, d: string) {
  const s = (w = 5.5) => `stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" fill="none"`;
  if (kind === 'run') return `
    <g>
      <circle cx="60" cy="31" r="7.5" fill="${c}"/>
      <polyline points="55,41 47,62" ${s(7)}/>
      <polyline points="55,45 67,53 77,46" ${s()}/>
      <polyline points="54,45 43,51 35,44" ${s()}/>
      <polyline points="47,62 60,70 58,86" ${s(6)}/>
      <polyline points="47,62 38,76 25,74" ${s(6)}/>
      <path d="M12 46 H26 M8 56 H21 M14 66 H24" ${s(3)} stroke-opacity=".6"/>
    </g>`;
  if (kind === 'bike') return `
    <circle cx="30" cy="74" r="13" ${s(4.5)}/><circle cx="72" cy="74" r="13" ${s(4.5)}/>
    <circle cx="30" cy="74" r="2.5" fill="${c}"/><circle cx="72" cy="74" r="2.5" fill="${c}"/>
    <polyline points="30,74 43,52 66,52 72,74" ${s(4)}/><polyline points="49,74 43,52" ${s(4)}/><polyline points="49,74 66,52" ${s(4)}/><polyline points="30,74 49,74" ${s(4)}/>
    <polyline points="66,52 64,45 72,45" ${s(4)}/><polyline points="38,50 47,50" ${s(4.5)}/>
    <circle cx="64" cy="29" r="6.5" fill="${c}"/>
    <polyline points="43,49 56,37" ${s(7)}/><polyline points="56,38 66,45" ${s(4.5)}/>
    <polyline points="43,49 55,62 50,74" ${s(5)}/>`;
  return `
    <circle cx="27" cy="77" r="11.5" ${s(4.5)}/><circle cx="74" cy="77" r="11.5" ${s(4.5)}/>
    <circle cx="27" cy="77" r="2.5" fill="${c}"/><circle cx="74" cy="77" r="2.5" fill="${c}"/>
    <path d="M27 77 L40 62 L66 62 L74 77" ${s(4)}/><path d="M66 62 L70 46 L79 46" ${s(4)}/>
    <path d="M38 60 C42 48 62 47 70 56 L64 63 L42 63 Z" fill="${c}"/>
    <path d="M26 62 L41 60 L40 55 L28 56 Z" fill="${c}"/>
    <circle cx="55" cy="33" r="7.5" fill="${c}"/><path d="M57 29 h8" stroke="${d}" stroke-width="2.4" stroke-linecap="round"/>
    <polyline points="52,41 40,55" ${s(7)}/><polyline points="53,42 67,47" ${s(4.5)}/>
    <polyline points="38,78 24,83 14,84" ${s(3.5)} stroke-opacity=".7"/>`;
}

export function badgeSvg(kind: Deporte, tier: number, locked = false, uid = ''): string {
  const t = Math.max(0, Math.min(6, tier));
  const [l, m, d] = locked ? ['#6A6F79', '#464A52', '#2B2E34'] : COL[t];
  const id = `${kind[0]}${t}${locked ? 'x' : ''}${uid}`, stars = Math.min(5, t + 1);
  const win = !locked && t >= 3, crown = !locked && t === 6, rays = !locked && t === 6, gem = !locked && t >= 4;
  const wing = (side: 1 | -1) => {
    const x = (v: number) => 60 + side * (v - 60);
    const f = (a: number, b: number, c: number, e: number, g: number, h: number) => `<path d="M${x(a)} ${b} C${x(c)} ${e} ${x(g)} ${h} ${x(g)} ${h} C${x(g - 6)} ${h + 18} ${x(c + 6)} ${e + 26} ${x(a)} ${b + 14} Z" fill="url(#o${id})" stroke="${d}" stroke-width="1.2"/>`;
    return f(14, 40, 2, 38, -22, 14) + f(14, 54, 0, 54, -22, 34) + f(16, 68, 4, 70, -18, 54);
  };
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-30 -22 180 166">
  <defs>
    <linearGradient id="o${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${l}"/><stop offset=".5" stop-color="${m}"/><stop offset="1" stop-color="${d}"/></linearGradient>
    <linearGradient id="r${id}" x1="1" y1="1" x2="0" y2="0"><stop offset="0" stop-color="${l}"/><stop offset=".5" stop-color="${m}"/><stop offset="1" stop-color="${d}"/></linearGradient>
    <linearGradient id="i${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2A2E37"/><stop offset="1" stop-color="#0A0C10"/></linearGradient>
    <radialGradient id="g${id}" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="${m}" stop-opacity=".55"/><stop offset="1" stop-color="${m}" stop-opacity="0"/></radialGradient>
  </defs>
  ${rays ? `<g stroke="${m}" stroke-opacity=".55" stroke-width="3" stroke-linecap="round">${Array.from({ length: 16 }, (_, i) => { const a = (Math.PI * 2 * i) / 16; return `<line x1="${(60 + 66 * Math.cos(a)).toFixed(1)}" y1="${(62 + 66 * Math.sin(a)).toFixed(1)}" x2="${(60 + 82 * Math.cos(a)).toFixed(1)}" y2="${(62 + 82 * Math.sin(a)).toFixed(1)}"/>`; }).join('')}</g><circle cx="60" cy="62" r="78" fill="url(#g${id})"/>` : ''}
  ${win ? wing(1) + wing(-1) : ''}
  <path d="M60 4 L108 21 V66 C108 98 84 116 60 126 C36 116 12 98 12 66 V21 Z" fill="url(#o${id})" stroke="${d}" stroke-width="2.4" stroke-linejoin="round"/>
  <path d="M60 12 L100 26 V65 C100 92 80 108 60 117 C40 108 20 92 20 65 V26 Z" fill="url(#r${id})" stroke="${d}" stroke-opacity=".6" stroke-width="1"/>
  <path d="M60 18 L94 30 V64 C94 88 77 102 60 110 C43 102 26 88 26 64 V30 Z" fill="url(#i${id})"/>
  <circle cx="60" cy="58" r="34" fill="url(#g${id})"/>
  <path d="M60 4 L108 21 V44 C90 36 74 34 60 34 C46 34 30 36 12 44 V21 Z" fill="#fff" opacity=".16"/>
  ${glyph(kind, l, d)}
  ${Array.from({ length: stars }, (_, i) => `<polygon points="${star(60 + (i - (stars - 1) / 2) * 13, 100, 5.8)}" fill="${l}" stroke="${d}" stroke-width=".8"/>`).join('')}
  ${gem ? `<polygon points="60,-8 68,2 60,12 52,2" fill="url(#o${id})" stroke="${d}" stroke-width="1.2"/>` : ''}
  ${crown ? `<path d="M32 8 L36 -12 L47 -2 L60 -18 L73 -2 L84 -12 L88 8 Z" fill="url(#o${id})" stroke="${d}" stroke-width="1.6" stroke-linejoin="round"/><circle cx="36" cy="-13" r="3" fill="${l}"/><circle cx="60" cy="-19" r="3.4" fill="${l}"/><circle cx="84" cy="-13" r="3" fill="${l}"/>` : ''}
</svg>`;
}

export function RankBadge({ kind, tier, size = 64, locked = false }: { kind: Deporte; tier: number; size?: number; locked?: boolean }) {
  const xml = React.useMemo(() => badgeSvg(kind, tier, locked, String(++SEQ)), [kind, tier, locked]);
  return <SvgXml xml={xml} width={size} height={size * 0.92} opacity={locked ? 0.8 : 1} />;
}
