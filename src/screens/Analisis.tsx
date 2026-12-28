import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import Svg, { Circle, Line, Path, Text as SText } from 'react-native-svg';
import { MapCard } from '../Avatar';
import { Icon } from '../icons';
import { useApp } from '../theme';
import { Card, H, PlusChip, Screen, SegTabs, Txt, ff, Section } from '../ui';

import { fmtKm, load, startOfWeek, weekKm } from '../stats';
export default function Analisis({ navigation }: any) {
  const { t, s } = useApp();
  const [p, setP] = useState<'Semana' | 'Mes' | 'Año'>('Mes');
  const N = p === 'Semana' ? 4 : p === 'Mes' ? 8 : 12; const L = load(s.uploads, N);
  const wkLbl = Array.from({ length: N }, (_, i) => { const d = new Date(startOfWeek(new Date()).getTime() - (N - 1 - i) * 7 * 86400000); return `${d.getDate()}/${d.getMonth() + 1}`; });
  const last7 = weekKm(s.uploads).reduce((a, b) => a + b, 0);
  const forma = L.forma[N - 1] || 0, fat = L.fatiga[N - 1] || 0;
  const has = s.uploads.some((u: any) => u.ts);
  const d = { x: wkLbl, forma: L.forma, fatiga: L.fatiga, badge: !has ? 'Sin datos' : fat > forma * 1.4 ? 'Fatiga alta' : fat < forma * 0.8 ? 'Descansado' : 'Equilibrado', msg: !has ? 'Graba o sube carreras y aquí verás cómo evolucionan tu forma y tu fatiga.' : fat > forma * 1.4 ? 'Has aumentado la carga rápido. Mete una salida suave o un día de descanso.' : fat < forma * 0.8 ? 'Vienes de una semana ligera: buen momento para una tirada de calidad.' : 'Tu carga está equilibrada. Mantén la regularidad.', ind: [['Forma', String(Math.round(forma)), 'media 6 semanas'], ['Fatiga', String(Math.round(fat)), 'media 7 días'], ['Esta semana', fmtKm(last7) + ' km', 'lun–dom']] };
  const MX = Math.max(80, ...L.forma, ...L.fatiga); const W = 320, Ht = 130; const n = Math.max(2, d.x.length);
  const recent = s.uploads.slice(0, 3);
  const X = (i: number) => 24 + (i * (W - 40)) / (n - 1); const Y = (v: number) => 120 - (v / MX) * 100;
  const path = (a: number[]) => a.map((v, i) => (i ? 'L' : 'M') + X(i) + ' ' + Y(v)).join(' ');
  if (!s.plus) return (<Screen><Text style={{ color: t.text, fontSize: 28, ...H }}>Análisis</Text><Card style={{ gap: 10 }}><Txt>El análisis de carga es parte de Ritmo Plus.</Txt><Pressable onPress={() => navigation.navigate('Plus')}><Txt color={t.accent} bold>Ver Ritmo Plus</Txt></Pressable></Card></Screen>);
  return (
    <Screen>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <Text style={{ color: t.text, fontSize: 26, ...H }}>Análisis</Text><PlusChip />
        <Pressable onPress={() => navigation.navigate('Plan')} style={{ height: 32, paddingHorizontal: 12, borderRadius: 16, borderWidth: 1, borderColor: t.border, backgroundColor: t.card, flexDirection: 'row', alignItems: 'center', gap: 6 }}><Icon name="flag" size={14} color={t.text} /><Text style={{ color: t.text, fontSize: 13, fontFamily: ff('600') }}>Plan</Text></Pressable>
      </View>
      <SegTabs options={[['Semana', 'Semana'], ['Mes', 'Mes'], ['Año', 'Año']]} value={p} onChange={setP} />
      <Card style={{ gap: 10 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}><Text style={{ color: t.text, fontSize: 17, ...H }}>Carga de entrenamiento</Text><View style={{ backgroundColor: t.dark ? '#F5F5F5' : '#0A0A0A', borderRadius: 12, paddingHorizontal: 10, height: 24, justifyContent: 'center' }}><Text style={{ color: t.dark ? '#0A0A0A' : '#fff', fontSize: 12, fontFamily: ff('700') }}>{d.badge}</Text></View></View>
        <View style={{ flexDirection: 'row', gap: 14 }}><Txt size={12}>● Forma</Txt><Txt size={12} color={t.accent}>● Fatiga</Txt></View>
        <Svg width="100%" height={Ht + 24} viewBox={`0 0 ${W} ${Ht + 24}`}>
          {[0, Math.round(MX / 2), Math.round(MX)].map((v) => <React.Fragment key={v}><Line x1={24} x2={W - 16} y1={Y(v)} y2={Y(v)} stroke={t.border} strokeWidth="1" /><SText x={0} y={Y(v) + 3} fontSize="9" fill={t.muted}>{v}</SText></React.Fragment>)}
          <Path d={path(d.forma)} stroke={t.text} strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <Path d={path(d.fatiga)} stroke={t.accent} strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <Circle cx={X(n - 1)} cy={Y(d.forma[n - 1])} r="4" fill={t.text} /><Circle cx={X(n - 1)} cy={Y(d.fatiga[n - 1])} r="4" fill={t.accent} />
          {d.x.map((l, i) => <SText key={i} x={X(i)} y={Ht + 14} fontSize="9" fill={t.muted} textAnchor="middle">{l}</SText>)}
        </Svg>
        <Txt muted size={13}>{d.msg}</Txt>
      </Card>
      <View style={{ flexDirection: 'row', gap: 10 }}>{d.ind.map(([l, v, sub]) => <Card key={l} style={{ flex: 1, padding: 12 }}><Txt muted size={12}>{l}</Txt><Text style={{ color: t.text, fontSize: 20, ...H }}>{v}</Text><Txt muted size={11}>{sub}</Txt></Card>)}</View>
      <Section>Esfuerzo reciente</Section>
      {recent.length === 0 ? <Txt muted>Todavía no hay actividades.</Txt> : null}
      {recent.map((r: any) => [r.t, `${r.when} · ${String(r.km).replace('.', ',')} km · ${r.pace}`, r.eff === 'Duro' ? 5 : r.eff === 'Fácil' ? 2 : 3]).map(([a, b, e]) => <Card key={a as string + b} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12 }}><View style={{ flex: 1 }}><Txt bold>{a}</Txt><Txt muted size={12}>{b}</Txt></View><View style={{ flexDirection: 'row', gap: 3, alignItems: 'flex-end' }}>{[0, 1, 2, 3, 4].map((k) => <View key={k} style={{ width: 5, height: 6 + k * 3, borderRadius: 2, backgroundColor: k < (e as number) ? t.accent : t.border }} />)}</View></Card>)}
    </Screen>
  );
}
