// Insignias de rango dibujadas a mano (SVG): escudo de metal + símbolo del deporte + estrellas, alas y corona según el nivel.
import React from 'react';
import Svg, { Circle, Defs, G, LinearGradient, Path, Polygon, Polyline, Stop } from 'react-native-svg';
import type { Deporte } from './rangos';

// [claro, medio, oscuro] por nivel: hierro, bronce, plata, oro, esmeralda, rubí, leyenda
const METAL: [string, string, string][] = [
  ['#C9CED6', '#8C94A1', '#4B515C'], ['#F0B07A', '#C27A3C', '#7A4519'], ['#FFFFFF', '#C3C9D2', '#7C8492'],
  ['#FFF1A8', '#F2B91D', '#B26E06'], ['#9CF2D0', '#25C48B', '#0A7352'], ['#FFB3B3', '#E23B3B', '#8E1414'], ['#EAD9FF', '#A06BFF', '#5B21C8'],
];
const star = (cx: number, cy: number, r: number) => Array.from({ length: 10 }, (_, i) => { const a = (Math.PI / 5) * i - Math.PI / 2, d = i % 2 ? r * 0.45 : r; return `${(cx + d * Math.cos(a)).toFixed(1)},${(cy + d * Math.sin(a)).toFixed(1)}`; }).join(' ');
const SHIELD = 'M50 2 L94 18 V62 C94 91 72 109 50 118 C28 109 6 91 6 62 V18 Z';
const INNER = 'M50 11 L85 24 V61 C85 85 67 100 50 108 C33 100 15 85 15 61 V24 Z';

function Glyph({ kind, c, w }: { kind: Deporte; c: string; w: number }) {
  const p = { stroke: c, strokeWidth: w, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, fill: 'none' };
  if (kind === 'run') return (<G><Circle cx={57} cy={37} r={6.5} fill={c} /><Polyline points="54,46 46,64" {...p} /><Polyline points="54,49 64,57 72,52" {...p} /><Polyline points="53,49 44,55 37,51" {...p} /><Polyline points="46,64 57,72 55,86" {...p} /><Polyline points="46,64 38,76 27,78" {...p} /></G>);
  if (kind === 'bike') return (<G><Circle cx={31} cy={72} r={13} {...p} /><Circle cx={69} cy={72} r={13} {...p} /><Polyline points="31,72 44,50 62,50 69,72" {...p} /><Polyline points="44,50 54,72 62,50" {...p} /><Polyline points="62,50 60,41 69,41" {...p} /><Polyline points="38,45 48,45" {...p} /></G>);
  return (<G><Circle cx={29} cy={76} r={11} {...p} /><Circle cx={72} cy={76} r={11} {...p} /><Polyline points="29,76 42,58 62,58 72,76" {...p} /><Path d="M40 56 C46 46 62 46 66 56 Z" fill={c} /><Polyline points="64,56 68,43 77,43" {...p} /><Polyline points="68,43 72,76" {...p} /><Polyline points="34,84 20,87" {...p} /></G>);
}

export function RankBadge({ kind, tier, size = 64, locked = false }: { kind: Deporte; tier: number; size?: number; locked?: boolean }) {
  const [l, m, d] = locked ? ['#5A5F69', '#3F434B', '#2A2D33'] : METAL[Math.max(0, Math.min(6, tier))];
  const id = `${kind}${tier}${locked ? 'x' : ''}`, stars = Math.min(5, tier);
  return (
    <Svg width={size} height={size * 1.05} viewBox="-16 -16 132 140" opacity={locked ? 0.8 : 1}>
      <Defs>
        <LinearGradient id={`o${id}`} x1="0" y1="0" x2="1" y2="1"><Stop offset="0" stopColor={l} /><Stop offset="0.5" stopColor={m} /><Stop offset="1" stopColor={d} /></LinearGradient>
        <LinearGradient id={`i${id}`} x1="0" y1="0" x2="0" y2="1"><Stop offset="0" stopColor="#23272F" /><Stop offset="1" stopColor="#0B0D11" /></LinearGradient>
      </Defs>
      {tier >= 4 && !locked ? (<G><Path d="M8 46 C-4 40 -12 26 -12 8 C2 12 10 22 14 34 Z" fill={`url(#o${id})`} /><Path d="M6 60 C-6 56 -14 46 -16 34 C-2 36 6 44 10 52 Z" fill={`url(#o${id})`} opacity={0.85} /><Path d="M92 46 C104 40 112 26 112 8 C98 12 90 22 86 34 Z" fill={`url(#o${id})`} /><Path d="M94 60 C106 56 114 46 116 34 C102 36 94 44 90 52 Z" fill={`url(#o${id})`} opacity={0.85} /></G>) : null}
      {tier >= 6 && !locked ? <Path d="M30 4 L36 -12 L43 0 L50 -14 L57 0 L64 -12 L70 4 Z" fill={`url(#o${id})`} stroke={d} strokeWidth={1.5} /> : null}
      <Path d={SHIELD} fill={`url(#o${id})`} stroke={d} strokeWidth={2} strokeLinejoin="round" />
      <Path d={INNER} fill={`url(#i${id})`} stroke={l} strokeWidth={1.5} strokeOpacity={0.7} />
      <Path d="M50 11 L85 24 V40 C70 34 58 33 50 33 C42 33 30 34 15 40 V24 Z" fill="#fff" opacity={0.07} />
      <Glyph kind={kind} c={locked ? '#6B7079' : l} w={5.5} />
      {Array.from({ length: stars }, (_, i) => <Polygon key={i} points={star(50 + (i - (stars - 1) / 2) * 15, 97, 6)} fill={locked ? '#555' : l} stroke={d} strokeWidth={0.8} />)}
      {tier === 0 && !locked ? <Polyline points="42,98 50,102 58,98" fill="none" stroke={l} strokeWidth={2} strokeLinecap="round" /> : null}
    </Svg>
  );
}
