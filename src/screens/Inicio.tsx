import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { Icon } from '../icons';
import { RealMap } from '../RealMap';
import { fmtKm, weekKm } from '../stats';
import { mix, useApp } from '../theme';
import { RankBadge } from '../RankBadge';
import { kmOf, rankOf } from '../rangos';
import { Btn, Card, H, Screen, Sheet, Title, Txt } from '../ui';

const DIAS = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];
const MES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const DSEM = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
const tsOf = (a: any) => a.ts || Number(String(a.id || '').slice(1)) || 0;
const day0 = (ts: number) => { const d = new Date(ts); d.setHours(0, 0, 0, 0); return d.getTime(); };
function racha(acts: any[]) {
  const days = new Set(acts.map((a) => day0(tsOf(a))).filter(Boolean));
  const D = 86400000; let d = day0(Date.now()); if (!days.has(d)) d -= D;
  let n = 0; while (days.has(d)) { n++; d -= D; } return n;
}
export default function Inicio({ navigation }: any) {
  const { t, s } = useApp();
  const [bell, setBell] = useState(false);
  const wk = weekKm(s.uploads); const tot = wk.reduce((a, b) => a + b, 0);
  const name = s.fullName || s.name;
  const now = new Date(); const h = now.getHours();
  const saludo = h < 7 ? 'Buenas noches' : h < 13 ? 'Buenos días' : h < 21 ? 'Buenas tardes' : 'Buenas noches';
  const first = (name || '').trim().split(' ')[0];
  const nW = wk.filter((x) => x > 0).length; const maxW = Math.max(1, ...wk); const today = (now.getDay() + 6) % 7;
  const m0 = new Date(now.getFullYear(), now.getMonth(), 1).getTime();
  const kmMes = s.uploads.filter((a: any) => tsOf(a) >= m0).reduce((t2: number, a: any) => t2 + (Number(a.km) || 0), 0);
  const kmTot = s.uploads.reduce((t2: number, a: any) => t2 + (Number(a.km) || 0), 0);
  const dark = mix(t.accent, '#000000', 0.5);
  const tile = (label: string, value: string, unit: string) => (
    <View key={label} style={{ flex: 1, backgroundColor: t.accentSoft, borderRadius: 18, padding: 14, gap: 2 }}>
      <Text style={{ color: t.accentText, fontSize: 11, fontFamily: 'Inter_600SemiBold', letterSpacing: 0.6 }}>{label.toUpperCase()}</Text>
      <Text style={{ color: t.text, fontSize: 24, ...H }}>{value}<Text style={{ color: t.muted, fontSize: 13, fontFamily: 'Inter_400Regular' }}> {unit}</Text></Text>
    </View>
  );
  return (
    <View style={{ flex: 1 }}>
      <Screen>
        <Title after={<Pressable onPress={() => navigation.navigate('Rangos')} style={{ flexDirection: 'row', alignItems: 'center', gap: 2 }}>{(['run', 'bike', 'moto'] as const).map((k) => <RankBadge key={k} kind={k} tier={rankOf(kmOf(s.uploads as any, k), k).i} size={34} />)}</Pressable>} right={<Pressable onPress={() => setBell(true)} style={{ width: 44, height: 44, borderRadius: 22, borderWidth: 1, borderColor: t.border, backgroundColor: t.card, alignItems: 'center', justifyContent: 'center' }}><Icon name="bell" size={22} color={t.text} /></Pressable>}>Ritmo</Title>
        <View style={{ marginTop: -4 }}>
          <Text style={{ color: t.text, fontSize: 22, ...H }}>{saludo}{first && first !== 'Corredor' ? `, ${first}` : ''}</Text>
          <Txt muted size={13}>{DSEM[now.getDay()]} {now.getDate()} de {MES[now.getMonth()]}</Txt>
        </View>
        <View style={{ borderRadius: 26, overflow: 'hidden', padding: 20, gap: 18 }}>
          <Svg width="100%" height="100%" preserveAspectRatio="none" style={{ position: 'absolute', left: 0, top: 0, right: 0, bottom: 0 }}>
            <Defs><LinearGradient id="hero" x1="0" y1="0" x2="1" y2="1"><Stop offset="0" stopColor={t.accent} /><Stop offset="1" stopColor={dark} /></LinearGradient></Defs>
            <Rect width="100%" height="100%" fill="url(#hero)" />
            <Circle cx="92%" cy="8%" r="90" fill="#FFFFFF" fillOpacity={0.1} />
            <Circle cx="78%" cy="110%" r="110" fill="#000000" fillOpacity={0.14} />
          </Svg>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' }}>
            <View>
              <Text style={{ color: t.onAccent, opacity: 0.85, fontSize: 12, fontFamily: 'Inter_600SemiBold', letterSpacing: 0.8 }}>ESTA SEMANA</Text>
              <Text style={{ color: t.onAccent, fontSize: 46, lineHeight: 52, ...H }}>{fmtKm(tot)}<Text style={{ fontSize: 18, opacity: 0.85 }}> km</Text></Text>
            </View>
            <View style={{ backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 14, paddingHorizontal: 12, paddingVertical: 8 }}><Text style={{ color: t.onAccent, fontSize: 13, fontFamily: 'Inter_600SemiBold' }}>{nW} {nW === 1 ? 'día activo' : 'días activos'}</Text></View>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', height: 74 }}>
            {DIAS.map((d, i) => (
              <View key={i} style={{ flex: 1, alignItems: 'center', gap: 6 }}>
                <View style={{ width: 16, height: Math.max(6, Math.round((wk[i] / maxW) * 44)), borderRadius: 8, backgroundColor: t.onAccent, opacity: wk[i] ? 1 : 0.28 }} />
                <Text style={{ color: t.onAccent, opacity: i === today ? 1 : 0.7, fontSize: 11, fontFamily: i === today ? 'Inter_700Bold' : 'Inter_400Regular' }}>{d}</Text>
              </View>
            ))}
          </View>
        </View>
        <View style={{ flexDirection: 'row', gap: 10 }}>
          {tile('Racha', String(racha(s.uploads)), racha(s.uploads) === 1 ? 'día' : 'días')}
          {tile('Este mes', fmtKm(kmMes), 'km')}
          {tile('Total', fmtKm(kmTot), 'km')}
        </View>
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <Pressable onPress={() => navigation.navigate('Grabar')} style={{ flex: 1.3, height: 54, borderRadius: 27, backgroundColor: t.accent, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 8 }}><Icon name="run" size={20} color={t.onAccent} /><Text style={{ color: t.onAccent, fontSize: 16, fontFamily: 'Inter_700Bold' }}>Grabar</Text></Pressable>
          <Pressable onPress={() => navigation.navigate('Subir')} style={{ flex: 1, height: 54, borderRadius: 27, borderWidth: 1.5, borderColor: t.accent, alignItems: 'center', justifyContent: 'center' }}><Text style={{ color: t.accentText, fontSize: 15, fontFamily: 'Inter_600SemiBold' }}>Subir</Text></Pressable>
          <Pressable onPress={() => navigation.navigate('Rutas')} style={{ flex: 1, height: 54, borderRadius: 27, borderWidth: 1.5, borderColor: t.accent, alignItems: 'center', justifyContent: 'center' }}><Text style={{ color: t.accentText, fontSize: 15, fontFamily: 'Inter_600SemiBold' }}>Rutas</Text></Pressable>
        </View>
        {s.uploads.length ? <Text style={{ color: t.text, fontSize: 20, marginTop: 4, ...H }}>Actividad reciente</Text> : null}
        {!s.plus ? <Card style={{ backgroundColor: t.accent, borderColor: t.accent }}><View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}><View style={{ flex: 1 }}><Text style={{ color: t.onAccent, fontWeight: '700', fontSize: 16 }}>Prueba Plus gratis</Text><Text style={{ color: t.onAccent, opacity: 0.85, fontSize: 13 }}>Planes y análisis avanzado</Text></View><Btn label="Probar" onPress={() => navigation.navigate('Plus')} style={{ height: 40, backgroundColor: '#fff' }} textColor="#0A0A0A" /></View></Card> : null}
        {s.uploads.length === 0 ? (
          <Card style={{ gap: 10, alignItems: 'center', paddingVertical: 28 }}>
            <Text style={{ color: t.text, fontSize: 18, ...H }}>No hay carreras guardadas</Text>
            <Txt muted size={13} style={{ textAlign: 'center' }}>Graba tu primera carrera con el GPS o sube una que ya hayas hecho.</Txt>
            <Btn label="Grabar una carrera" onPress={() => navigation.navigate('Grabar')} />
            <Btn kind="ghost" label="Subir una actividad" onPress={() => navigation.navigate('Subir')} />
          </Card>
        ) : s.uploads.map((a: any) => (
          <Card key={a.id} onPress={() => navigation.navigate(a.kind === 'moto' ? 'MotoDetalle' : 'Resumen', { a: { ...a, title: a.t } })} style={{ gap: 12 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <View style={{ width: 42, height: 42, borderRadius: 21, backgroundColor: t.accentSoft, alignItems: 'center', justifyContent: 'center' }}><Icon name={a.kind === 'run' ? 'run' : a.kind === 'moto' ? 'routes' : 'bike'} size={20} color={t.accentText} /></View>
              <View style={{ flex: 1 }}><Txt bold>{name}</Txt><Txt muted size={12}>{a.when} · {a.t}</Txt></View>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}><Icon name={a.kind === 'run' ? 'run' : a.kind === 'moto' ? 'routes' : 'bike'} size={14} color={t.muted} /><Txt muted size={12}>{a.kind === 'run' ? 'Carrera' : a.kind === 'moto' ? 'Moto' : 'Bici'}</Txt></View>
            </View>
            {a.route ? <RealMap points={a.route} h={170} kind={a.kind} avatarSize={44} radius={14} /> : null}
            <View style={{ flexDirection: 'row' }}>
              {[['Distancia', String(a.km).replace('.', ',') + ' km'], [a.kind === 'run' ? 'Ritmo' : 'Velocidad', a.pace], ['Tiempo', a.time]].map(([l, v]) => <View key={l} style={{ flex: 1 }}><Txt muted size={12}>{l}</Txt><Txt bold size={15}>{v}</Txt></View>)}
            </View>
          </Card>
        ))}
      </Screen>
      <Sheet visible={bell} onClose={() => setBell(false)} title="Notificaciones">
        <Txt muted>No tienes notificaciones. Aquí aparecerán los avisos de tus retos y actividades.</Txt>
        <Btn label="Cerrar" onPress={() => setBell(false)} />
      </Sheet>
    </View>
  );
}
