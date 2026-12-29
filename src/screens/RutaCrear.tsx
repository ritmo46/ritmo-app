import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Image, PanResponder, Pressable, Text, View } from 'react-native';
import Svg, { Circle as SCircle, Polyline } from 'react-native-svg';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Location from 'expo-location';
import { Icon } from '../icons';
import { useApp } from '../theme';
import { Btn, Circle, H, Input, Sheet, Txt, ff } from '../ui';

const TS = 256;
const worldPx = (lat: number, lon: number, z: number) => {
  const n = TS * 2 ** z, s = Math.sin((lat * Math.PI) / 180);
  return { x: ((lon + 180) / 360) * n, y: (0.5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI)) * n };
};
const fromPx = (x: number, y: number, z: number) => {
  const n = TS * 2 ** z, m = (0.5 - y / n) * 4 * Math.PI;
  return { lat: (Math.asin(Math.tanh(m / 2)) * 180) / Math.PI, lon: (x / n) * 360 - 180 };
};
const dist = (a: { lat: number; lon: number }, b: { lat: number; lon: number }) => {
  const R = 6371, dLa = ((b.lat - a.lat) * Math.PI) / 180, dLo = ((b.lon - a.lon) * Math.PI) / 180;
  const q = Math.sin(dLa / 2) ** 2 + Math.cos((a.lat * Math.PI) / 180) * Math.cos((b.lat * Math.PI) / 180) * Math.sin(dLo / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(q));
};

export default function RutaCrear({ navigation, route: rt }: any) {
  const { t, s, set } = useApp();
  const modoAct = rt?.params?.modo === 'actividad';
  const [center, setCenter] = useState<{ lat: number; lon: number } | null>(null);
  const [z, setZ] = useState(15);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [pts, setPts] = useState<{ lat: number; lon: number }[]>([]);
  const [q, setQ] = useState(''); const [msg, setMsg] = useState('Buscando tu ubicación…');
  const [save, setSave] = useState(false); const [name, setName] = useState('');

  // Siempre la versión más reciente para los gestos (el PanResponder se crea una sola vez).
  const cr = useRef(center); cr.current = center;
  const zr = useRef(z); zr.current = z;
  const sr = useRef(size); sr.current = size;
  const st = useRef({ px: { x: 0, y: 0 }, x: 0, y: 0, moved: false });

  useEffect(() => {
    (async () => {
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== 'granted') throw new Error('perm');
        const p = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
        setCenter({ lat: p.coords.latitude, lon: p.coords.longitude }); setMsg('');
      } catch {
        const old = (s.uploads || []).find((u: any) => u.route && u.route.length);
        if (old) { setCenter({ lat: old.route[0].latitude, lon: old.route[0].longitude }); setMsg('Sin ubicación: te llevo a tu última actividad. Busca un lugar o arrastra el mapa.'); }
        else { setCenter({ lat: 40.4168, lon: -3.7038 }); setMsg('Sin ubicación: busca tu zona arriba o arrastra el mapa.'); }
      }
    })();
  }, []);

  const addAt = (x: number, y: number) => {
    const c = cr.current; if (!c) return;
    const k = worldPx(c.lat, c.lon, zr.current), w = sr.current;
    const p = fromPx(k.x + (x - w.w / 2), k.y + (y - w.h / 2), zr.current);
    setPts((a) => [...a, p]);
  };
  const pan = useRef(PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onMoveShouldSetPanResponder: () => true,
    onPanResponderGrant: (e) => { const c = cr.current; if (!c) return; st.current = { px: worldPx(c.lat, c.lon, zr.current), x: e.nativeEvent.locationX, y: e.nativeEvent.locationY, moved: false }; },
    onPanResponderMove: (_e, g) => {
      if (Math.abs(g.dx) + Math.abs(g.dy) > 8) st.current.moved = true;
      if (!st.current.moved) return;
      const n = fromPx(st.current.px.x - g.dx, st.current.px.y - g.dy, zr.current); setCenter({ lat: n.lat, lon: n.lon });
    },
    onPanResponderRelease: () => { if (!st.current.moved) addAt(st.current.x, st.current.y); },
  })).current;

  const v = useMemo(() => {
    if (!center || !size.w) return null;
    const c = worldPx(center.lat, center.lon, z), x0 = c.x - size.w / 2, y0 = c.y - size.h / 2, n = 2 ** z;
    const tiles: { k: string; u: string; l: number; tp: number }[] = [];
    for (let ty = Math.floor(y0 / TS); ty <= Math.floor((y0 + size.h) / TS); ty++) for (let tx = Math.floor(x0 / TS); tx <= Math.floor((x0 + size.w) / TS); tx++) {
      if (ty < 0 || ty >= n) continue;
      const xx = ((tx % n) + n) % n;
      tiles.push({ k: `${z}/${tx}/${ty}`, u: `https://tile.openstreetmap.org/${z}/${xx}/${ty}.png`, l: tx * TS - x0, tp: ty * TS - y0 });
    }
    const xy = pts.map((p) => { const w = worldPx(p.lat, p.lon, z); return { x: w.x - x0, y: w.y - y0 }; });
    return { tiles, xy };
  }, [center?.lat, center?.lon, z, size.w, size.h, pts.length]);

  const km = pts.reduce((a, p, i) => (i ? a + dist(pts[i - 1], p) : 0), 0);
  const kmTxt = km.toFixed(2).replace('.', ',');
  const line = v ? v.xy.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ') : '';
  const buscar = async () => {
    if (!q.trim()) return;
    setMsg('Buscando…');
    try {
      const r = await (await fetch(`https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(q.trim())}`)).json();
      if (r && r[0]) { setCenter({ lat: parseFloat(r[0].lat), lon: parseFloat(r[0].lon) }); setZ(15); setMsg(''); } else setMsg('No encontré ese lugar.');
    } catch { setMsg('No se pudo buscar (sin conexión).'); }
  };
  const usar = () => navigation.navigate('Subir', { trazado: pts.map((p) => ({ latitude: p.lat, longitude: p.lon })), km: Math.round(km * 100) / 100, n: Date.now() });
  const guardar = () => {
    const route = pts.map((p) => ({ latitude: p.lat, longitude: p.lon }));
    const dd = `${km.toFixed(1).replace('.', ',')} km`;
    set({ routes: [{ id: 'm' + Date.now(), n: name.trim() || 'Mi ruta', km: Math.round(km * 100) / 100, d: dd, mine: true, route }, ...(s.routes || [])] });
    setSave(false); navigation.goBack();
  };
  const zb = { width: 40, height: 40, borderRadius: 20, backgroundColor: t.card, borderWidth: 1, borderColor: t.border, alignItems: 'center' as const, justifyContent: 'center' as const };

  return (
    <View style={{ flex: 1, backgroundColor: t.bg }}>
      <SafeAreaView style={{ flex: 1, padding: 16, gap: 10 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Circle onPress={() => navigation.goBack()}><Icon name="back" size={22} color={t.text} sw={2} /></Circle>
          <Text style={{ color: t.text, fontSize: 18, ...H }}>{modoAct ? 'Trazar recorrido' : 'Crear ruta'}</Text>
          <Text style={{ color: t.accent, fontSize: 18, ...H }}>{kmTxt} km</Text>
        </View>
        <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
          <View style={{ flex: 1 }}><Input label="" placeholder="Buscar un lugar (ciudad, calle, parque…)" value={q} onChangeText={setQ} onSubmitEditing={buscar} returnKeyType="search" autoCapitalize="sentences" /></View>
          <Pressable onPress={buscar} style={{ height: 52, paddingHorizontal: 16, borderRadius: 14, backgroundColor: t.accent, alignItems: 'center', justifyContent: 'center', marginTop: 11 }}><Text style={{ color: t.onAccent, fontFamily: ff('700') }}>Buscar</Text></Pressable>
        </View>
        {msg ? <Txt muted size={12}>{msg}</Txt> : pts.length === 0 ? <Txt muted size={12}>Toca el mapa para marcar cada punto de la ruta. Arrastra para moverte.</Txt> : <Txt muted size={12}>{pts.length} puntos · toca para añadir más</Txt>}
        <View style={{ flex: 1 }}>
          <View {...pan.panHandlers} onLayout={(e) => setSize({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })} style={[{ flex: 1, borderRadius: 18, overflow: 'hidden', backgroundColor: t.dark ? '#1B1B1B' : '#EDEDED' }, { touchAction: 'none', userSelect: 'none', cursor: 'crosshair' } as any]}>
            <View pointerEvents="none" style={{ position: 'absolute', left: 0, top: 0, right: 0, bottom: 0 }}>
              {v?.tiles.map((k) => <Image key={k.k} source={{ uri: k.u }} style={[{ position: 'absolute', left: k.l, top: k.tp, width: TS, height: TS }, (t.dark ? { filter: 'invert(1) hue-rotate(180deg) grayscale(.6) brightness(.85)' } : { filter: 'grayscale(.75) contrast(.95)' }) as any]} />)}
              {v ? <Svg width={size.w} height={size.h} style={{ position: 'absolute', left: 0, top: 0 }}>
                {v.xy.length > 1 ? <Polyline points={line} fill="none" stroke="#fff" strokeWidth={9} strokeLinejoin="round" strokeLinecap="round" /> : null}
                {v.xy.length > 1 ? <Polyline points={line} fill="none" stroke={t.accent} strokeWidth={5} strokeLinejoin="round" strokeLinecap="round" /> : null}
                {v.xy.map((p, i) => <SCircle key={i} cx={p.x} cy={p.y} r={i === 0 ? 8 : i === v.xy.length - 1 ? 7 : 4.5} fill={i === 0 ? '#16A34A' : i === v.xy.length - 1 ? t.accent : '#fff'} stroke={i === 0 || i === v.xy.length - 1 ? '#fff' : t.accent} strokeWidth={i === 0 || i === v.xy.length - 1 ? 3 : 2} />)}
              </Svg> : null}
              <Text style={{ position: 'absolute', right: 6, bottom: 4, fontSize: 9, color: '#444', backgroundColor: '#FFF8', paddingHorizontal: 4, borderRadius: 4 }}>© OpenStreetMap</Text>
            </View>
          </View>
          <View style={{ position: 'absolute', right: 10, top: 10, gap: 8 }}>
            <Pressable onPress={() => setZ((x) => Math.min(18, x + 1))} style={zb}><Text style={{ color: t.text, fontSize: 22, lineHeight: 24 }}>+</Text></Pressable>
            <Pressable onPress={() => setZ((x) => Math.max(3, x - 1))} style={zb}><Text style={{ color: t.text, fontSize: 24, lineHeight: 26 }}>−</Text></Pressable>
          </View>
        </View>
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <Btn kind="ghost" label="Deshacer" onPress={() => setPts((a) => a.slice(0, -1))} disabled={!pts.length} style={{ flex: 1, height: 48 }} />
          <Btn kind="ghost" label="Borrar todo" onPress={() => setPts([])} disabled={!pts.length} style={{ flex: 1, height: 48 }} />
        </View>
        <Btn label={modoAct ? 'Usar este recorrido' : 'Guardar ruta'} onPress={modoAct ? usar : () => setSave(true)} disabled={pts.length < 2} />
      </SafeAreaView>
      <Sheet visible={save} onClose={() => setSave(false)} title="Guardar ruta">
        <Txt muted size={13}>{kmTxt} km · {pts.length} puntos</Txt>
        <Input label="Nombre" value={name} onChangeText={setName} autoCapitalize="sentences" />
        <Btn label="Guardar" onPress={guardar} />
      </Sheet>
    </View>
  );
}
