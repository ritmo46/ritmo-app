import React from 'react';
import { Text, View } from 'react-native';
import { SvgXml } from 'react-native-svg';
import { BikeArt, MapArt, MotoArt, RunnerArt } from './art';
import { Look, bikeSvg, motoSvg, runnerSvg } from './avatarSvg';
import { kmOf, rankOf } from './rangos';
import { mix, useApp } from './theme';

// Avatares realistas: se dibujan con avatarSvg.ts a partir de tu aspecto (Ajustes del avatar) y de tu rango.
const RATIO = { run: 64 / 92, bike: 94 / 84, moto: 124 / 84 };
const RATIO_REAL = { run: 64 / 92, bike: 94 / 74, moto: 124 / 74 };
function useLook(kind: 'run' | 'bike' | 'moto', moving: boolean) {
  const { s } = useApp();
  const [tick, setTick] = React.useState(0);
  React.useEffect(() => {
    if (!moving) return;
    const id = setInterval(() => setTick((x) => x + 1), kind === 'run' ? 150 : 140);
    return () => clearInterval(id);
  }, [moving, kind]);
  const tier = rankOf(kmOf(s.uploads as any, kind), kind).i;
  const look: Look = { style: s.avStyle, skin: s.skin, accent: s.cap, shirt: s.shirt, hair: s.hair, hairColor: s.hairColor, beard: s.beard, glasses: s.glasses, head: s.head, tier, motoColor: s.motoColor, helmet: s.helmet, pose: kind === 'moto' ? 0 : tick % 2, wheel: tick * 38 };
  return { look, s };
}
type AvProps = { size?: number; moving?: boolean; face?: boolean; skin?: string; cap?: string; shirt?: string; bike?: string; helmet?: string };
const FACE_VB = { run: '22 -2 30 30', bike: '47 -4 32 32', moto: '59 -3 30 30' };
const FACE_TOON = { run: '19 3 33 33', bike: '44 -8 36 36', moto: '53 -8 38 38' };
function Av({ kind, size = 80, moving = false, face = false, ...o }: AvProps & { kind: 'run' | 'bike' | 'moto' }) {
  const { look, s } = useLook(kind, moving);
  if (s.avStyle === 'original') {
    const skin = o.skin ?? s.skin, cap = o.cap ?? s.cap, shirt = o.shirt ?? s.shirt;
    const art = kind === 'run' ? <RunnerArt size={face ? size * 2.6 : size} skin={skin} cap={cap} shirt={shirt} pose={moving ? Math.round((look.wheel || 0) / 38) : undefined} /> : kind === 'bike' ? <BikeArt size={face ? size * 2.6 : size} skin={skin} cap={cap} shirt={shirt} /> : <MotoArt size={face ? size * 2.6 : size} skin={skin} shirt={shirt} bike={o.bike ?? s.motoColor} helmet={o.helmet ?? s.helmet} />;
    if (!face) return art;
    const S = size * 2.6, hx = kind === 'run' ? 0.4375 : 0.7, hy = kind === 'run' ? 0.2 : 0.22;
    return <View style={{ width: size, height: size, overflow: 'hidden' }}><View style={{ position: 'absolute', left: size / 2 - hx * S, top: size / 2 - hy * S }}>{art}</View></View>;
  }
  if (o.skin) look.skin = o.skin; if (o.cap) look.accent = o.cap; if (o.shirt) look.shirt = o.shirt; if (o.bike) look.motoColor = o.bike; if (o.helmet) look.helmet = o.helmet;
  let xml = kind === 'run' ? runnerSvg(look) : kind === 'bike' ? bikeSvg(look) : motoSvg(look);
  if (face) { xml = xml.replace(/viewBox="[^"]+"/, `viewBox="${look.style === 'real' ? FACE_VB[kind] : FACE_TOON[kind]}"`); return <SvgXml xml={xml} width={size} height={size} />; }
  return <SvgXml xml={xml} width={size * (look.style === 'real' ? RATIO_REAL : RATIO)[kind]} height={size} />;
}
export function Runner(p: AvProps) { return <Av kind="run" {...p} />; }
export function Bike(p: AvProps) { return <Av kind="bike" {...p} />; }
export function Moto(p: AvProps) { return <Av kind="moto" {...p} />; }
// Retrato (cara y hombros) para la foto de perfil.
export function AvatarFace({ kind, size }: { kind: 'run' | 'bike' | 'moto'; size: number }) { return <Av kind={kind} size={size} face />; }
export type Kind = 'run' | 'bike' | 'moto';
// Avatar que acompaña a cada tipo de actividad.
export function KindAvatar({ kind, size, moving = false }: { kind: Kind; size: number; moving?: boolean }) {
  return kind === 'moto' ? <Moto size={size} moving={moving} /> : kind === 'bike' ? <Bike size={size} moving={moving} /> : <Runner size={size} moving={moving} />;
}
export function Ini({ text, size = 40, bg, color }: { text: string; size?: number; bg: string; color: string }) {
  return <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: bg, alignItems: 'center', justifyContent: 'center' }}><Text style={{ color, fontWeight: '700', fontSize: size * 0.36 }}>{text}</Text></View>;
}
// Mapa realista del diseño con la ruta y el avatar en la posición actual (final de la ruta: 328,62 sobre 350x340).
export function MapCard({ h = 220, kind = 'run', avatarSize = 52, radius = 20 }: { h?: number; kind?: Kind; avatarSize?: number; radius?: number }) {
  const { t } = useApp();
  const route = t.dark ? mix(t.accent, '#FFFFFF', 0.2) : t.accent;
  return (
    <View style={{ height: h, borderRadius: radius, overflow: 'hidden' }}>
      <MapArt dark={t.dark} route={route} />
      <View style={{ position: 'absolute', right: '4%', top: h * 0.02, alignItems: 'center' }} pointerEvents="none">
        <KindAvatar kind={kind} size={avatarSize} />
      </View>
    </View>
  );
}
export { RouteSketch } from './sketch';

export function MapThumb({ w = 84, h = 70 }: { w?: number; h?: number }) {
  const { t } = useApp();
  return <View style={{ width: w, height: h, borderRadius: 10, overflow: 'hidden' }}><MapArt dark={t.dark} route={t.dark ? mix(t.accent, '#FFFFFF', 0.2) : t.accent} /></View>;
}
