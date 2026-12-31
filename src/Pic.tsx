import React from 'react';
import Svg, { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';
import { mix, useApp } from './theme';

// Dibujos propios de la app (sin emojis). Todos en una rejilla de 48x48 con dos tonos:
// c = color principal, d = color de los detalles (el del fondo donde se dibuja).
const star = (cx: number, cy: number, R: number, r: number) => Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + (i * Math.PI) / 5; const q = i % 2 ? r : R; return `${i ? 'L' : 'M'}${(cx + q * Math.cos(a)).toFixed(1)} ${(cy + q * Math.sin(a)).toFixed(1)}`; }).join('') + 'Z';
const cloud = 'M14 40h20a8.5 8.5 0 0 0 1.2-16.9A11.5 11.5 0 0 0 13.4 21 9.8 9.8 0 0 0 14 40z';
const rays = (cx: number, cy: number, r1: number, r2: number) => Array.from({ length: 8 }, (_, i) => { const a = (i * Math.PI) / 4; return `M${(cx + r1 * Math.cos(a)).toFixed(1)} ${(cy + r1 * Math.sin(a)).toFixed(1)}L${(cx + r2 * Math.cos(a)).toFixed(1)} ${(cy + r2 * Math.sin(a)).toFixed(1)}`; }).join('');
const S = (c: string, w = 3) => ({ stroke: c, strokeWidth: w, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, fill: 'none' });

type R = (c: string, d: string) => React.ReactNode;
const medal = (inner: React.ReactNode): R => (c, d) => (<>
  <Path d="M14 3h9l5 15h-9z" fill={c} opacity={0.55} /><Path d="M34 3h-9l-5 15h9z" fill={c} opacity={0.85} />
  <Circle cx={24} cy={30} r={14} fill={c} /><Circle cx={24} cy={30} r={10} {...S(d, 1.8)} opacity={0.6} />
</>);
const DR: Record<string, R> = {
  medal: (c, d) => (<>
    <Path d="M14 3h9l5 15h-9z" fill={c} opacity={0.55} /><Path d="M34 3h-9l-5 15h9z" fill={c} opacity={0.85} />
    <Circle cx={24} cy={30} r={14} fill={c} /><Circle cx={24} cy={30} r={10} {...S(d, 1.8)} opacity={0.6} /><Path d={star(24, 30, 6.5, 2.8)} fill={d} />
  </>),
  trophy: (c, d) => (<>
    <Path d="M14 6h20v12a10 10 0 0 1-20 0z" fill={c} /><Path d="M14 10H7v3a7 7 0 0 0 7 7M34 10h7v3a7 7 0 0 1-7 7" {...S(c, 3.2)} />
    <Rect x={21} y={27} width={6} height={8} fill={c} opacity={0.8} /><Path d="M14 43h20v-4a3 3 0 0 0-3-3H17a3 3 0 0 0-3 3z" fill={c} />
    <Path d={star(24, 15, 5.5, 2.4)} fill={d} /><Path d="M18 9v8" stroke={d} strokeWidth={1.6} strokeLinecap="round" opacity={0.5} />
  </>),
  upload: (c, d) => (<>
    <Path d="M7 29v9a4 4 0 0 0 4 4h26a4 4 0 0 0 4-4v-9" {...S(c, 4)} /><Path d="M24 5l12 13h-7.5v15h-9V18H12z" fill={c} /><Path d="M21 10l-4 5" stroke={d} strokeWidth={1.6} strokeLinecap="round" opacity={0.55} />
  </>),
  bike: (c, d) => (<>
    <Circle cx={11} cy={31} r={8} {...S(c, 3.2)} /><Circle cx={37} cy={31} r={8} {...S(c, 3.2)} />
    <Path d="M11 31l8-15h13l5 15M19 16l5 15H11M24 31l8-15" {...S(c, 3.2)} /><Path d="M32 16l-2-6h5M15 11h8" {...S(c, 3.2)} />
    <Circle cx={11} cy={31} r={2} fill={c} /><Circle cx={37} cy={31} r={2} fill={c} /><Circle cx={24} cy={31} r={3} fill={c} /><Circle cx={24} cy={31} r={1.2} fill={d} />
  </>),
  moto: (c, d) => (<>
    <Circle cx={10} cy={33} r={8} {...S(c, 3.200)} /><Circle cx={38} cy={33} r={8} {...S(c, 3.200)} /><Circle cx={10} cy={33} r={2} fill={c} /><Circle cx={38} cy={33} r={2} fill={c} />
    <Path d="M15 23c0-4 3-7 7-7h5c3 0 5 1.500 6.500 4l1.500 3H15z" fill={c} /><Path d="M6 23c0-1.800 1.200-3 3-3h7v4H6z" fill={c} />
    <Path d="M17 28h14v5H17z" fill={c} opacity={0.7} /><Path d="M38 33l-4.500-13 2.500-6h5M10 33l8-6M2 31h9" {...S(c, 3)} />
    <Path d="M20 20h8" stroke={d} strokeWidth={1.800} strokeLinecap="round" opacity={0.6} />
  </>),
  watch: (c, d) => (<>
    <Path d="M17 3h14l2 10H15z" fill={c} opacity={0.6} /><Path d="M15 35h18l-2 10H17z" fill={c} opacity={0.6} />
    <Rect x={10} y={11} width={28} height={26} rx={10} fill={c} /><Circle cx={24} cy={24} r={9} fill={d} />
    <Path d="M24 24v-6M24 24l5 3" {...S(c, 2.6)} /><Rect x={38} y={20} width={3.5} height={8} rx={1.5} fill={c} />
  </>),
  shoe: (c, d) => (<>
    <Path d="M4 36V15Q4 12.500 6.500 12.500H12Q13.500 12.500 14.200 14Q16.500 20 23 20Q31 20 37 25Q44 28 44.500 32.500V36Z" fill={c} />
    <Path d="M2.500 35h43v3.500a3 3 0 0 1-3 3h-37a3 3 0 0 1-3-3z" fill={c} opacity={0.75} /><Path d="M3 35.500h42" stroke={d} strokeWidth={1.600} opacity={0.6} />
    <Path d="M21 21l-2.500-4.500M26 22l-2.500-4.500M31 24.500l-2.500-4" stroke={d} strokeWidth={2.200} strokeLinecap="round" opacity={0.75} />
    <Path d="M36 26q5.500 3 7.500 8" {...S(d, 1.800)} opacity={0.6} /><Path d="M8 28h16" {...S(d, 2.400)} opacity={0.5} />
  </>),
  lock: (c, d) => (<>
    <Path d="M14 21v-6a10 10 0 0 1 20 0v6" {...S(c, 4.5)} /><Rect x={9} y={20} width={30} height={23} rx={7} fill={c} />
    <Circle cx={24} cy={30} r={3.8} fill={d} /><Rect x={22.200} y={31} width={3.600} height={7} rx={1.800} fill={d} />
  </>),
  people: (c, d) => (<>
    <Circle cx={10} cy={20} r={4.800} fill={c} opacity={0.6} /><Path d="M1 40c0-6.500 3-10.500 8-10.500 1.500 0 2.500.3 3.500.8C10.500 32.500 9.500 36 9.500 40z" fill={c} opacity={0.6} />
    <Circle cx={38} cy={20} r={4.800} fill={c} opacity={0.6} /><Path d="M47 40c0-6.500-3-10.500-8-10.500-1.500 0-2.500.3-3.500.8 2 2.200 3 5.700 3 9.700z" fill={c} opacity={0.6} />
    <Circle cx={24} cy={14} r={7} fill={c} /><Path d="M11 43c0-9 5-15 13-15s13 6 13 15z" fill={c} /><Path d="M19 36h10" stroke={d} strokeWidth={1.600} strokeLinecap="round" opacity={0.5} />
  </>),
  heart: (c, d) => (<>
    <Path d="M24 43S5 31 5 18a10 10 0 0 1 19-4 10 10 0 0 1 19 4c0 13-19 25-19 25z" fill={c} /><Path d="M10 24h9l3-7 4 12 3-6h9" {...S(d, 2.600)} />
  </>),
  pin: (c, d) => (<>
    <Ellipse cx={24} cy={43} rx={9} ry={2.500} fill={c} opacity={0.35} /><Path d="M24 42S9 28 9 18.500a15 15 0 0 1 30 0C39 28 24 42 24 42z" fill={c} /><Circle cx={24} cy={18.500} r={6} fill={d} />
  </>),
  route: (c, d) => (<>
    <Path d="M12 38h14a7 7 0 0 0 0-14H22a7 7 0 0 1 0-14h14" {...S(c, 3.400)} strokeDasharray="1 0" />
    <Circle cx={10} cy={38} r={5.500} fill={c} /><Circle cx={10} cy={38} r={2} fill={d} />
    <Path d="M38 4a6 6 0 0 1 6 6c0 4.500-6 11-6 11s-6-6.500-6-11a6 6 0 0 1 6-6z" fill={c} /><Circle cx={38} cy={10} r={2.200} fill={d} />
  </>),
  gear: (c, d) => (<>
    <Path d={Array.from({ length: 8 }, (_, i) => { const a = (i * Math.PI) / 4; const f = (r: number, o: number) => `${(24 + r * Math.cos(a + o)).toFixed(1)} ${(24 + r * Math.sin(a + o)).toFixed(1)}`; return `${i ? 'L' : 'M'}${f(21, -0.2)}L${f(21, 0.2)}L${f(16, 0.32)}L${f(16, 0.46)}`; }).join('') + 'Z'} fill={c} />
    <Circle cx={24} cy={24} r={16} fill={c} /><Circle cx={24} cy={24} r={7} fill={d} />
  </>),
  moon: (c, d) => (<>
    <Path d="M34 6A19 19 0 1 0 42 34 15 15 0 0 1 34 6z" fill={c} /><Circle cx={30} cy={18} r={1.800} fill={d} /><Circle cx={22} cy={30} r={2.500} fill={d} opacity={0.7} /><Path d={star(40, 12, 3.500, 1.400)} fill={c} />
  </>),
  mic: (c, d) => (<>
    <Rect x={16} y={3} width={16} height={26} rx={8} fill={c} /><Path d="M9 22a15 15 0 0 0 30 0M24 37v7M17 44h14" {...S(c, 3.400)} /><Path d="M20 11h8M20 16h8M20 21h8" stroke={d} strokeWidth={1.800} strokeLinecap="round" opacity={0.6} />
  </>),
  ruler: (c, d) => (<>
    <Rect x={2} y={14} width={44} height={20} rx={4} fill={c} transform="rotate(-20 24 24)" />
    <G transform="rotate(-20 24 24)">{[8, 14, 20, 26, 32, 38].map((x, i) => <Path key={x} d={`M${x} 14v${i % 2 ? 6 : 9}`} stroke={d} strokeWidth={2} strokeLinecap="round" />)}</G>
  </>),
  cloud: (c, d) => (<>
    <Path d="M13 38h22a9 9 0 0 0 1.500-17.900A12.500 12.500 0 0 0 12.500 17 10.500 10.500 0 0 0 13 38z" fill={c} /><Path d="M24 33V21M18.500 26.500L24 21l5.500 5.500" {...S(d, 3)} />
  </>),
  sos: (c, d) => (<>
    <Path d="M24 3l17 6v13c0 11-7.500 19-17 23C14.500 41 7 33 7 22V9z" fill={c} /><Path d="M24 14v12" {...S(d, 4)} /><Circle cx={24} cy={33} r={2.600} fill={d} />
  </>),
  clock: (c, d) => (<>
    <Circle cx={24} cy={24} r={20} fill={c} /><Circle cx={24} cy={24} r={16} {...S(d, 1.600)} opacity={0.5} /><Path d="M24 12v12l8 5" {...S(d, 3.200)} />
  </>),
  count: (c, d) => (<>
    <Circle cx={24} cy={24} r={20} fill={c} /><Path d="M14 25l7 7 13-15" {...S(d, 4.500)} />
  </>),
  dice: (c, d) => (<>
    <Rect x={6} y={6} width={36} height={36} rx={9} fill={c} />{[[15, 15], [33, 15], [24, 24], [15, 33], [33, 33]].map(([x, y]) => <Circle key={x + '' + y} cx={x} cy={y} r={3.200} fill={d} />)}
  </>),
  // Logros
  b_first: (c, d) => DR.shoe(c, d),
  b_n10: (c, d) => (<>
    <Rect x={7} y={4} width={34} height={40} rx={7} fill={c} />
    {[14, 24, 34].map((y) => <G key={y}><Path d={`M13 ${y}l3 3 5-6`} {...S(d, 2.800)} /><Path d={`M26 ${y}h9`} {...S(d, 2.800)} opacity={0.7} /></G>)}
  </>),
  b_n50: (c, d) => (<>
    <Path d="M24 3c2 8 14 12 14 26a14 14 0 0 1-28 0c0-6 3-10 7-13 0 4 2 7 4 8-2-8-1-15 3-21z" fill={c} /><Path d="M24 45a7 7 0 0 1-7-7c0-5 4-7 7-12 3 5 7 7 7 12a7 7 0 0 1-7 7z" fill={d} opacity={0.85} />
  </>),
  b_t50: (c, d) => (<>
    <Circle cx={24} cy={24} r={20} fill={c} /><G {...S(d, 2.400)} opacity={0.75}><Ellipse cx={24} cy={24} rx={8.500} ry={20} /><Path d="M4 24h40M7 14h34M7 34h34" /></G>
  </>),
  b_t100: (c, d) => (<>
    <Path d="M24 2c8 5 10 14 8 24l-4 6H20l-4-6c-2-10 0-19 8-24z" fill={c} /><Circle cx={24} cy={16} r={4} fill={d} />
    <Path d="M16 24l-8 9 8-2zM32 24l8 9-8-2z" fill={c} opacity={0.7} /><Path d="M20 35h8l-4 11z" fill={c} opacity={0.55} />
  </>),
  b_t500: (c, d) => (<>
    <Circle cx={38} cy={10} r={4.500} fill={c} opacity={0.6} /><Path d="M1 42L17 12l10 16 6-8 14 22z" fill={c} /><Path d="M17 12l-5.500 10 5.500-2 4 3.500 3-5z" fill={d} opacity={0.9} />
  </>),
  b_t1000: (c, d) => (<>
    <Path d="M5 35L2 13l11 9 11-14 11 14 11-9-3 22z" fill={c} /><Rect x={6} y={37} width={36} height={6} rx={2} fill={c} opacity={0.8} />
    <Circle cx={24} cy={28} r={2.800} fill={d} /><Circle cx={13} cy={29} r={1.800} fill={d} opacity={0.7} /><Circle cx={35} cy={29} r={1.800} fill={d} opacity={0.7} />
  </>),
  b_s3: (c, d) => (<>
    <Rect x={14} y={3} width={5} height={10} rx={2.500} fill={c} /><Rect x={29} y={3} width={5} height={10} rx={2.500} fill={c} />
    <Rect x={5} y={8} width={38} height={36} rx={7} fill={c} opacity={0.9} /><Path d="M5 19h38" stroke={d} strokeWidth={2} opacity={0.6} />
    {[14, 24, 34].map((x) => <Circle key={x} cx={x} cy={30} r={3.500} fill={d} />)}
  </>),
  b_s7: (c, d) => (<>
    <Path d="M28 2L8 27h13l-4 19 23-28H26z" fill={c} /><Path d="M27 8L15 24" stroke={d} strokeWidth={1.800} strokeLinecap="round" opacity={0.5} />
  </>),
  b_n100: (c, d) => (<>
    <Path d="M24 3l17 6v13c0 11-7.500 19-17 23C14.500 41 7 33 7 22V9z" fill={c} /><Path d={star(24, 22, 9, 4)} fill={d} /><Path d="M14 38h20" {...S(c, 3)} opacity={0.6} />
  </>),
  b_n250: (c, d) => (<>
    <Circle cx={24} cy={24} r={21} fill={c} /><Circle cx={24} cy={24} r={16} {...S(d, 1.800)} opacity={0.6} /><Path d={star(24, 24, 10.500, 4.400)} fill={d} /><Path d={star(24, 24, 4.500, 2)} fill={c} />
  </>),
  b_k42: (c, d) => (<>
    <Path d="M14 3h9l5 15h-9z" fill={c} opacity={0.55} /><Path d="M34 3h-9l-5 15h9z" fill={c} opacity={0.85} /><Circle cx={24} cy={30} r={14} fill={c} />
    <Path d="M14 38C9 34 8 27 11 21M34 38c5-4 6-11 3-17" {...S(d, 2.400)} opacity={0.8} /><Path d="M18 24l6 11 6-11" {...S(d, 3)} /><Path d="M18 24h12" {...S(d, 3)} />
  </>),
  b_t2500: (c, d) => (<>
    <Circle cx={24} cy={24} r={13} fill={c} /><Ellipse cx={24} cy={24} rx={22} ry={7} {...S(c, 3.200)} transform="rotate(-20 24 24)" /><Path d="M14 22c6 3 14 3 20 0" {...S(d, 2.200)} opacity={0.7} />
  </>),
  b_t5000: (c, d) => (<>
    <Path d={star(24, 25, 22, 10)} fill={c} /><Circle cx={24} cy={25} r={7} fill={d} /><Circle cx={24} cy={25} r={3} fill={c} />
  </>),
  b_s14: (c, d) => (<>
    <Rect x={14} y={3} width={5} height={10} rx={2.500} fill={c} /><Rect x={29} y={3} width={5} height={10} rx={2.500} fill={c} /><Rect x={5} y={8} width={38} height={36} rx={7} fill={c} opacity={0.9} /><Path d="M5 19h38" stroke={d} strokeWidth={2} opacity={0.6} />
    {[12, 20, 28, 36].map((x) => <G key={x}><Circle cx={x} cy={26} r={2.400} fill={d} /><Circle cx={x} cy={35} r={2.400} fill={d} /></G>)}
  </>),
  b_s30: (c, d) => (<>
    <Rect x={14} y={3} width={5} height={10} rx={2.500} fill={c} /><Rect x={29} y={3} width={5} height={10} rx={2.500} fill={c} /><Rect x={5} y={8} width={38} height={36} rx={7} fill={c} opacity={0.9} /><Path d="M5 19h38" stroke={d} strokeWidth={2} opacity={0.6} />
    <Path d="M14 31l7 7 13-13" {...S(d, 4.500)} />
  </>),
  b_m1000: (c, d) => (<>
    <Circle cx={24} cy={24} r={21} fill={c} /><G transform="translate(8 9) scale(0.67)"><Circle cx={10} cy={33} r={8} {...S(d, 3.600)} /><Circle cx={38} cy={33} r={8} {...S(d, 3.600)} /><Path d="M15 23c0-4 3-7 7-7h5c3 0 5 1.500 6.500 4l1.500 3H15z" fill={d} /><Path d="M38 33l-4.500-13 2.500-6h5M10 33l8-6" {...S(d, 3.400)} /></G>
  </>),
  year: (c, d) => DR.b_s3(c, d),
  // Tiempo
  w_sun: (c) => (<><Circle cx={24} cy={24} r={10} fill={c} /><Path d={rays(24, 24, 15, 21)} {...S(c, 3.200)} /></>),
  w_part: (c, d) => (<><Circle cx={17} cy={16} r={7.500} fill={c} opacity={0.9} /><Path d={rays(17, 16, 11.500, 15.500)} {...S(c, 2.600)} opacity={0.9} /><Path d={cloud} fill={c} stroke={d} strokeWidth={2.400} transform="translate(2 -3)" /></>),
  w_cloud: (c) => (<Path d={cloud} fill={c} transform="translate(0 -2) scale(1)" />),
  w_rain: (c, d) => (<><Path d={cloud} fill={c} transform="translate(0 -8)" /><Path d="M16 36l-2 6M24 36l-2 6M32 36l-2 6" {...S(c, 3.200)} /></>),
  w_snow: (c, d) => (<><Path d={cloud} fill={c} transform="translate(0 -8)" />{[15, 24, 33].map((x, i) => <Circle key={x} cx={x} cy={i === 1 ? 41 : 37} r={2.600} fill={c} />)}</>),
  w_fog: (c) => (<><Path d={cloud} fill={c} transform="translate(0 -8)" /><Path d="M10 36h28M14 42h20" {...S(c, 3)} opacity={0.75} /></>),
};
DR.b_k5 = (c, d) => (<>{medal(null)(c, d)}<Path d="M24 25v10" {...S(d, 3)} /></>);
DR.b_k10 = (c, d) => (<>{medal(null)(c, d)}<Path d="M21 25v10M27 25v10" {...S(d, 3)} /></>);
DR.b_k21 = (c, d) => (<>{medal(null)(c, d)}<Path d={star(24, 30, 6.500, 2.800)} fill={d} /></>);

export type PicName = string;
export function Pic({ name, size = 28, c, d }: { name: PicName; size?: number; c?: string; d?: string }) {
  const { t } = useApp();
  const r = DR[name]; if (!r) return null;
  return <Svg width={size} height={size} viewBox="0 0 48 48">{r(c ?? t.accent, d ?? t.accentSoft)}</Svg>;
}
// Dibujo del tiempo según el código de Open-Meteo.
export const wxPic = (c: number) => (c === 0 || c === 1 ? 'w_sun' : c === 2 ? 'w_part' : c === 3 ? 'w_cloud' : c === 45 || c === 48 ? 'w_fog' : c >= 71 && c <= 77 ? 'w_snow' : c >= 51 ? 'w_rain' : 'w_cloud');
export function WxPic({ code, size = 28, c, d }: { code: number; size?: number; c?: string; d?: string }) { return <Pic name={wxPic(code)} size={size} c={c} d={d} />; }
// Para dibujar sobre cabeceras de color (blanco / tono oscuro del acento).
export function usePicOnHero() { const { t } = useApp(); return { c: t.onAccent, d: mix(t.accent, '#000000', 0.25) }; }
