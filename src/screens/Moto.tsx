import React, { useEffect, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import * as Location from 'expo-location';
import { Moto } from '../Avatar';
import { RealMap } from '../RealMap';
import { Stop } from '../moto';
import { fetchWx, wxIcon, wxLabel, Wx } from '../weather';
import { useApp } from '../theme';
import { Btn, Card, H, Hdr, Screen, Section, Txt, PageHero } from '../ui';
import { Celebracion } from '../Celebracion';
import { deleteActivity } from '../stats';

const f1 = (n: number) => n.toFixed(1).replace('.', ',');
const dur = (s: number) => (s >= 3600 ? `${Math.floor(s / 3600)} h ${Math.round((s % 3600) / 60)} min` : s >= 60 ? `${Math.floor(s / 60)} min ${Math.round(s % 60)} s` : `${Math.round(s)} s`);
const hhmm = (ms: number) => { const d = new Date(ms); return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };

// Apartado de moto: totales, botón para grabar y la lista de salidas.
export default function MotoHome({ navigation }: any) {
  const { t, s } = useApp();
  const list = s.uploads.filter((a: any) => a.kind === 'moto');
  const km = list.reduce((a: number, r: any) => a + (r.km || 0), 0);
  const top = list.reduce((m: number, r: any) => Math.max(m, r.ms?.maxKmh || 0), 0);
  return (
    <Screen>
      <Hdr nav={navigation} title="Moto" center />
      <PageHero label="Moto" big={f1(km)} unit="km" sub={list.length ? `${list.length} ${list.length === 1 ? 'salida guardada' : 'salidas guardadas'}` : 'Aún no tienes salidas'} emoji={<View style={{ width: 96, height: 96, borderRadius: 48, backgroundColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center' }}><Moto size={64} /></View>} stats={[['Salidas', String(list.length)], ['Kilómetros', f1(km)], ['Vel. máx.', top ? Math.round(top) + ' km/h' : '0 km/h']]} action={{ label: 'Grabar una salida en moto', onPress: () => navigation.navigate('Main', { screen: 'Grabar', params: { kind: 'moto' } }) }} />
      <Section>Mis salidas</Section>
      {list.length === 0 ? <Card><Txt muted>No hay salidas en moto guardadas. Cuando grabes una, aparecerá aquí con su velocidad máxima, paradas y el tiempo que hacía.</Txt></Card> : null}
      {list.map((a: any) => (
        <Card key={a.id} onPress={() => navigation.navigate('MotoDetalle', { a: { ...a, title: a.t } })} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12 }}>
          <View style={{ width: 46, height: 46, borderRadius: 23, backgroundColor: t.accentSoft, alignItems: 'center', justifyContent: 'center' }}><Text style={{ fontSize: 22 }}>🏍️</Text></View>
          <View style={{ flex: 1, gap: 2 }}><Txt bold>{a.t}</Txt><Txt muted size={13}>{a.when} · {f1(a.km)} km · máx. {Math.round(a.ms?.maxKmh || 0)} km/h</Txt></View>
          <Text style={{ color: t.accent, fontSize: 18, ...H }}>{f1(a.km)}<Text style={{ fontSize: 11 }}> km</Text></Text>
        </Card>
      ))}
    </Screen>
  );
}

// Detalle de una salida en moto.
export function MotoDetalle({ navigation, route }: any) {
  const { t, s, set } = useApp(); const [del, setDel] = useState(false); const [party, setParty] = useState(!!route.params.fresh);
  const a = route.params.a; const ms = a.ms; const wx: Wx | undefined = a.wx; const pts = a.route || [];
  const [replay, setReplay] = useState(0); const [anim, setAnim] = useState(true);
  const [places, setPlaces] = useState<Record<number, string>>({}); const [stopWx, setStopWx] = useState<Record<number, Wx | null>>({});
  const stops: Stop[] = (ms?.stops || []).slice(0, 5);
  useEffect(() => {
    stops.forEach(async (st, i) => {
      try { const g = (await Location.reverseGeocodeAsync({ latitude: st.latitude, longitude: st.longitude }))[0]; const n = [g?.street, g?.city].filter(Boolean).join(', '); if (n) setPlaces((p) => ({ ...p, [i]: n })); } catch {}
      fetchWx(st.latitude, st.longitude).then((w) => setStopWx((p) => ({ ...p, [i]: w })));
    });
  }, []);
  const Cell = ({ l, v, u }: { l: string; v: string; u?: string }) => <Card style={{ width: '48%', padding: 12 }}><Txt muted size={12}>{l}</Txt><Text style={{ color: t.text, fontSize: 22, ...H }}>{v}<Text style={{ fontSize: 12, color: t.muted }}> {u}</Text></Text></Card>;
  return (
    <Screen>
      <Celebracion visible={party} onClose={() => setParty(false)} kind="moto" km={a.km} />
      <Hdr nav={navigation} title="Salida en moto" center />
      <Txt muted size={13}>{a.when} · {a.title || a.t}</Txt>
      {pts.length > 1 ? <>
        <RealMap points={pts} h={270} kind="moto" avatarSize={50} animate={anim} replayKey={replay} celebrate={replay > 0} colorBySpeed markers={stops.map((s) => ({ latitude: s.latitude, longitude: s.longitude, color: '#EA580C' }))} />
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <Txt muted size={11}>Lento</Txt><View style={{ flex: 1, height: 6, borderRadius: 3, flexDirection: 'row', overflow: 'hidden' }}>{['#2563EB', '#16A34A', '#FACC15', '#EA580C', '#DC2626'].map((c) => <View key={c} style={{ flex: 1, backgroundColor: c }} />)}</View><Txt muted size={11}>Rápido</Txt>
          <Pressable onPress={() => { setAnim(true); setReplay(replay + 1); }}><Txt color={t.accentText} bold size={13}>↻ Repetir</Txt></Pressable>
        </View>
        {stops.length ? <Txt muted size={11}>● Los puntos naranjas son tus paradas.</Txt> : null}
      </> : <Card><Txt muted>Esta salida no tiene recorrido GPS.</Txt></Card>}
      {ms ? <>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, justifyContent: 'space-between' }}>
          <Cell l="Velocidad máxima" v={String(Math.round(ms.maxKmh))} u="km/h" />
          <Cell l="Velocidad media" v={f1(ms.avgKmh)} u="km/h" />
          <Cell l="Media en marcha" v={f1(ms.movingKmh)} u="km/h" />
          <Cell l="Distancia" v={f1(a.km)} u="km" />
          <Cell l="Tiempo total" v={dur(ms.secs)} />
          <Cell l="Tiempo en marcha" v={dur(ms.movingSecs)} />
        </View>
        <Section>Tramos más rápidos</Section>
        <Card style={{ paddingVertical: 4 }}>
          {(ms.fastest || []).length === 0 ? <Txt muted style={{ padding: 12 }}>Hacen falta al menos 1 km recorrido para calcular tramos.</Txt> : (ms.fastest || []).map((x: any, i: number) => <View key={i} style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 12, borderBottomWidth: i < (ms.fastest || []).length - 1 ? 1 : 0, borderBottomColor: t.border }}><Txt bold>{i + 1}. Del km {x.from} al {x.to}</Txt><Txt bold color={t.accent}>{Math.round(x.kmh)} km/h</Txt></View>)}
        </Card>
        <Section>Paradas</Section>
        <Card style={{ gap: 10 }}>
          <Txt muted size={13}>{(ms.stops || []).length ? `${(ms.stops || []).length} ${(ms.stops || []).length === 1 ? 'parada' : 'paradas'} · ${dur(ms.stoppedSecs)} parado en total` : 'No hiciste paradas de más de 20 segundos.'}</Txt>
          {stops.map((st, i) => <View key={i} style={{ gap: 2, paddingTop: 8, borderTopWidth: 1, borderTopColor: t.border }}>
            <Txt bold>{places[i] || `${st.latitude.toFixed(4)}, ${st.longitude.toFixed(4)}`}</Txt>
            <Txt muted size={12}>{hhmm(st.at)} · {dur(st.secs)}{stopWx[i] ? ` · ${wxIcon(stopWx[i]!.code)} ${Math.round(stopWx[i]!.temp)}° · humedad ${Math.round(stopWx[i]!.hum)} %` : ''}</Txt>
          </View>)}
        </Card>
      </> : null}
      <Section>El tiempo en la salida</Section>
      {wx ? <Card style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <View><Text style={{ color: t.text, fontSize: 30, ...H }}>{wxIcon(wx.code)} {Math.round(wx.temp)}°</Text><Txt muted size={13}>{wxLabel(wx.code)}{wx.feels != null ? ` · sensación ${Math.round(wx.feels)}°` : ''}</Txt></View>
        <View style={{ alignItems: 'flex-end' }}><Txt bold>Humedad {Math.round(wx.hum)} %</Txt><Txt muted size={13}>Viento {Math.round(wx.wind)} km/h</Txt></View>
      </Card> : <Card><Txt muted>No se pudo obtener el tiempo (sin conexión durante la salida).</Txt></Card>}
      {ms ? <>
        <Section>Más datos</Section>
        <Card style={{ gap: 8 }}>
          {[['Racha más larga sin parar', f1(ms.longestRun) + ' km'], ['Salida', pts[0]?.t ? hhmm(pts[0].t) : '—'], ['Llegada', pts.length && pts[pts.length - 1]?.t ? hhmm(pts[pts.length - 1].t) : '—'], ['Tiempo parado', dur(ms.stoppedSecs)]].map(([l, v]) => <View key={l} style={{ flexDirection: 'row', justifyContent: 'space-between' }}><Txt muted>{l}</Txt><Txt bold>{v}</Txt></View>)}
        </Card>
      </> : null}
      {del ? <Card style={{ gap: 10 }}>
        <Txt bold>¿Eliminar esta salida?</Txt><Txt muted size={13}>Se borrará del historial y de tus estadísticas y rangos. No se puede deshacer.</Txt>
        <Btn label="Sí, eliminar" onPress={() => { deleteActivity(s, set, a); navigation.goBack(); }} />
        <Btn kind="ghost" label="Cancelar" onPress={() => setDel(false)} />
      </Card> : <Btn kind="ghost" label="Eliminar salida" onPress={() => setDel(true)} />}
    </Screen>
  );
}
