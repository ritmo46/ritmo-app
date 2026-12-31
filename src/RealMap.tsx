import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Easing, Image, Pressable, Text, View } from 'react-native';
import { Confetti } from './Celebracion';
import Svg, { Circle, Polyline, Text as SText } from 'react-native-svg';
import { Kind, KindAvatar } from './Avatar';
import { useApp } from './theme';

export type Pt = { latitude: number; longitude: number; t?: number; sp?: number };
export type PhotoMark = { latitude: number; longitude: number; u: string };
export type Marker = { latitude: number; longitude: number; color?: string };
const TS = 256;
// El personaje salta de alegría unos segundos (al acabar la repetición del recorrido).
function Salta({ on, children }: { on: boolean; children: React.ReactNode }) {
  const y = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!on) { y.setValue(0); return; }
    const a = Animated.loop(Animated.sequence([
      Animated.timing(y, { toValue: -22, duration: 280, easing: Easing.out(Easing.quad), useNativeDriver: true }),
      Animated.timing(y, { toValue: 0, duration: 280, easing: Easing.in(Easing.quad), useNativeDriver: true }),
    ]), { iterations: 8 });
    a.start(); return () => a.stop();
  }, [on]);
  return <Animated.View style={{ transform: [{ translateY: y }] }}>{children}</Animated.View>;
}
const worldPx = (lat: number, lon: number, z: number) => {
  const n = TS * 2 ** z, s = Math.sin((lat * Math.PI) / 180);
  return { x: ((lon + 180) / 360) * n, y: (0.5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI)) * n };
};
// De lento (azul) a rápido (rojo) para colorear el recorrido según la velocidad.
const speedColor = (f: number) => ['#2563EB', '#16A34A', '#FACC15', '#EA580C', '#DC2626'][Math.max(0, Math.min(4, Math.round(f * 4)))];

// Mapa real estilo Google Maps (teselas claras), la ruta con borde blanco y el avatar siempre en el último punto de la línea.
// Con `animate` la línea se dibuja sola desde la salida y el avatar la recorre.
export function RealMap({ points, h = 260, kind = 'run', avatarSize = 52, radius = 20, follow = false, center, animate = false, replayKey = 0, colorBySpeed = false, markers = [], guide = [], celebrate = false, moving = false, photoMarks = [], onPhoto }: { photoMarks?: PhotoMark[]; onPhoto?: (i: number) => void; points: Pt[]; h?: number; kind?: Kind; avatarSize?: number; radius?: number; follow?: boolean; center?: Pt | null; animate?: boolean; replayKey?: number; colorBySpeed?: boolean; markers?: Marker[]; guide?: Pt[]; celebrate?: boolean; moving?: boolean }) {
  const { t } = useApp();
  const [w, setW] = useState(0);
  const [prog, setProg] = useState(animate ? 0 : 1);
  const good = (q: any) => q && Number.isFinite(q.latitude) && Number.isFinite(q.longitude);
  const clean = (points || []).filter(good);
  const pts = clean.length ? clean : center && good(center) ? [center] : [];
  useEffect(() => {
    if (!animate) { setProg(1); return; }
    let raf = 0; const t0 = Date.now(); const dur = 7000; setProg(0);
    const tick = () => { const f = Math.min(1, (Date.now() - t0) / dur); setProg(f); if (f < 1) raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [animate, replayKey, pts.length]);
  const v = useMemo(() => {
    if (!w || !pts.length) return null;
    const last = pts[pts.length - 1];
    let z = 17, cLat = last.latitude, cLon = last.longitude;
    if (!follow && pts.length > 1) {
      const la = pts.map((p) => p.latitude), lo = pts.map((p) => p.longitude);
      const minLa = Math.min(...la), maxLa = Math.max(...la), minLo = Math.min(...lo), maxLo = Math.max(...lo);
      cLat = (minLa + maxLa) / 2; cLon = (minLo + maxLo) / 2;
      for (z = 18; z > 3; z--) {
        const a = worldPx(maxLa, minLo, z), b = worldPx(minLa, maxLo, z);
        if (b.x - a.x < w * 0.78 && b.y - a.y < h * 0.7) break;
      }
    }
    const c = worldPx(cLat, cLon, z), x0 = c.x - w / 2, y0 = c.y - h / 2, n = 2 ** z;
    const tiles: { k: string; u: string; l: number; tp: number }[] = [];
    for (let ty = Math.floor(y0 / TS); ty <= Math.floor((y0 + h) / TS); ty++) for (let tx = Math.floor(x0 / TS); tx <= Math.floor((x0 + w) / TS); tx++) {
      if (ty < 0 || ty >= n) continue;
      const xx = ((tx % n) + n) % n;
      // Estilo Strava: mapa sobrio en tonos grises (claro u oscuro según el tema) para que la ruta destaque.
      tiles.push({ k: `${z}/${xx}/${ty}`, u: `https://tile.openstreetmap.org/${z}/${xx}/${ty}.png`, l: tx * TS - x0, tp: ty * TS - y0 });
    }
    const xy = pts.map((p) => { const q = worldPx(p.latitude, p.longitude, z); return { x: q.x - x0, y: q.y - y0, sp: p.sp ?? 0 }; });
    const km: { x: number; y: number; n: number }[] = []; let total = 0;
    if (!follow && pts.length > 1) {
      let acc = 0, next = 1;
      for (let i = 1; i < pts.length; i++) {
        const R = 6371000, a = pts[i - 1], b = pts[i], dLa = ((b.latitude - a.latitude) * Math.PI) / 180, dLo = ((b.longitude - a.longitude) * Math.PI) / 180;
        const q = Math.sin(dLa / 2) ** 2 + Math.cos((a.latitude * Math.PI) / 180) * Math.cos((b.latitude * Math.PI) / 180) * Math.sin(dLo / 2) ** 2;
        acc += (2 * R * Math.asin(Math.sqrt(q))) / 1000;
        while (acc >= next && km.length < 60) { const u = xy[i]; km.push({ x: u.x, y: u.y, n: next }); next++; }
      }
      total = acc;
    }
    const mk = markers.map((m) => { const q = worldPx(m.latitude, m.longitude, z); return { x: q.x - x0, y: q.y - y0, color: m.color || '#DC2626' }; });
    const gxy = guide.map((p) => { const q = worldPx(p.latitude, p.longitude, z); return `${(q.x - x0).toFixed(1)},${(q.y - y0).toFixed(1)}`; }).join(' ');
    const pm = photoMarks.map((m) => { const q = worldPx(m.latitude, m.longitude, z); return { x: q.x - x0, y: q.y - y0, u: m.u }; });
    return { tiles, xy, mk, km, total, gxy, pm };
  }, [w, h, pts.length, pts[pts.length - 1]?.latitude, pts[pts.length - 1]?.longitude, follow, markers.length, photoMarks.length, t.dark, guide.length]);

  // Parte visible de la línea según el progreso (para la animación) y posición exacta del avatar en su punta.
  const vis = useMemo(() => {
    if (!v) return null;
    const xy = v.xy; if (xy.length < 2 || prog >= 1) return { path: xy, head: xy[xy.length - 1] };
    const len: number[] = [0]; for (let i = 1; i < xy.length; i++) len.push(len[i - 1] + Math.hypot(xy[i].x - xy[i - 1].x, xy[i].y - xy[i - 1].y));
    const goal = len[len.length - 1] * prog; let i = 1; while (i < len.length - 1 && len[i] < goal) i++;
    const seg = len[i] - len[i - 1] || 1, f = Math.max(0, Math.min(1, (goal - len[i - 1]) / seg));
    const head = { x: xy[i - 1].x + (xy[i].x - xy[i - 1].x) * f, y: xy[i - 1].y + (xy[i].y - xy[i - 1].y) * f, sp: xy[i].sp };
    return { path: [...xy.slice(0, i), head], head };
  }, [v, prog]);

  const maxSp = useMemo(() => Math.max(1, ...pts.map((p) => p.sp || 0)), [pts.length]);
  const line = vis ? vis.path.map((q) => `${q.x.toFixed(1)},${q.y.toFixed(1)}`).join(' ') : '';
  const end = vis?.head; const celebrating = celebrate && animate && prog >= 1 && pts.length > 1;
  const colored = colorBySpeed && vis && vis.path.length > 1;
  return (
    <View style={{ height: h, borderRadius: radius, overflow: 'hidden', backgroundColor: t.dark ? '#1B1B1B' : '#EDEDED' }} onLayout={(e) => setW(e.nativeEvent.layout.width)}>
      {v?.tiles.map((k) => <Image key={k.k} source={{ uri: k.u }} style={[{ position: 'absolute', left: k.l, top: k.tp, width: TS, height: TS }, (t.dark ? { filter: 'invert(1) hue-rotate(180deg) grayscale(.6) brightness(.85)' } : { filter: 'grayscale(.75) contrast(.95)' }) as any]} />)}
      {v && vis ? <Svg width={w} height={h} style={{ position: 'absolute', left: 0, top: 0 }}>
        {v.gxy && guide.length > 1 ? <Polyline points={v.gxy} fill="none" stroke="#2563EB" strokeOpacity={0.8} strokeWidth={6} strokeDasharray="10 8" strokeLinejoin="round" strokeLinecap="round" /> : null}
        {vis.path.length > 1 ? <Polyline points={line} fill="none" stroke={t.dark ? '#000' : '#fff'} strokeOpacity={t.dark ? 0.6 : 1} strokeWidth={9} strokeLinejoin="round" strokeLinecap="round" /> : null}
        {vis.path.length > 1 && !colored ? <Polyline points={line} fill="none" stroke={t.accent} strokeWidth={5} strokeLinejoin="round" strokeLinecap="round" /> : null}
        {colored ? vis.path.slice(1).map((q, i) => <Polyline key={i} points={`${vis.path[i].x.toFixed(1)},${vis.path[i].y.toFixed(1)} ${q.x.toFixed(1)},${q.y.toFixed(1)}`} fill="none" stroke={speedColor((q.sp || 0) / maxSp)} strokeWidth={5.5} strokeLinecap="round" />) : null}
        {v.km.filter((k) => prog >= 1 || k.n <= prog * v.total).map((k) => <React.Fragment key={k.n}><Circle cx={k.x} cy={k.y} r={9} fill="#fff" stroke={t.accent} strokeWidth={2} /><SText x={k.x} y={k.y + 3.5} fontSize={k.n > 9 ? 8.5 : 10} fontWeight="700" fill="#111" textAnchor="middle">{k.n}</SText></React.Fragment>)}
        {v.xy.length > 1 ? <Circle cx={v.xy[0].x} cy={v.xy[0].y} r={7} fill="#16A34A" stroke="#fff" strokeWidth={3} /> : null}
        {v.mk.map((m, i) => <Circle key={i} cx={m.x} cy={m.y} r={7} fill={m.color} stroke="#fff" strokeWidth={2.5} />)}
        {end ? <Circle cx={end.x} cy={end.y} r={5.5} fill={t.accent} stroke="#fff" strokeWidth={2.5} /> : null}
      </Svg> : null}
      {end ? <View pointerEvents="none" style={{ position: 'absolute', left: end.x - avatarSize / 2, top: end.y - avatarSize + 4, width: avatarSize, height: avatarSize, alignItems: 'center' }}><Salta on={celebrating}><KindAvatar kind={kind} size={avatarSize} moving={moving || (animate && prog < 1 && prog > 0) || celebrating} /></Salta></View> : null}
      {v?.pm.map((m, i) => <Pressable key={i} onPress={() => onPhoto?.(i)} hitSlop={6} style={{ position: 'absolute', left: m.x - 21, top: m.y - 21, width: 42, height: 42, borderRadius: 21, borderWidth: 3, borderColor: '#fff', overflow: 'hidden', backgroundColor: '#888', shadowColor: '#000', shadowOpacity: 0.4, shadowRadius: 4, elevation: 4 }}><Image source={{ uri: m.u }} style={{ width: 36, height: 36 }} /></Pressable>)}
      {celebrating && w ? <Confetti W={w} H={h} count={50} /> : null}
      <Text style={{ position: 'absolute', right: 6, bottom: 4, fontSize: 9, color: t.dark ? '#ddd' : '#444', backgroundColor: t.dark ? '#0008' : '#FFF8', paddingHorizontal: 4, borderRadius: 4 }}>© OpenStreetMap</Text>
    </View>
  );
}
