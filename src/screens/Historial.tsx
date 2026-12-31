import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import Svg, { Circle as SvgCircle, Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { fmtKm, period, records } from '../stats';
import { Icon } from '../icons';
import { Pic } from '../Pic';
import { mix, useApp } from '../theme';
import { Card, Circle, Chip, H, PlusChip, Screen, SegTabs, Sheet, Txt, ff, Section } from '../ui';

export default function Historial({ navigation }: any) {
  const { t, s } = useApp();
  const [p, setP] = useState<'Semana' | 'Mes' | 'Año'>('Mes');
  const [off, setOff] = useState(0);
  const [filter, setFilter] = useState(false);
  const [mode, setMode] = useState<'Todas' | 'Carrera' | 'Series'>('Todas');
  const ref = new Date(); if (p === 'Semana') ref.setDate(ref.getDate() + off * 7); else if (p === 'Mes') { ref.setDate(1); ref.setMonth(ref.getMonth() + off); } else ref.setFullYear(ref.getFullYear() + off);
  const MS = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
  const w0 = new Date(ref); w0.setDate(w0.getDate() - ((w0.getDay() + 6) % 7)); const w1 = new Date(w0); w1.setDate(w1.getDate() + 6);
  const d0 = period(s.uploads, p, ref); const MFULL = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
  const d = off === 0 ? d0 : { ...d0, cur: -1, head: p === 'Semana' ? `${w0.getDate()} ${MS[w0.getMonth()]} – ${w1.getDate()} ${MS[w1.getMonth()]}` : p === 'Mes' ? `${MFULL[ref.getMonth()]} ${ref.getFullYear()}` : String(ref.getFullYear()) }; const RECORDS = records(s.uploads); const max = Math.max(...d.bars.map((b) => b[1]), 1);
  const list = s.uploads.filter((r) => mode === 'Todas' || (mode === 'Series' ? /Series/.test(r.t) : !/Series/.test(r.t)));
  return (
    <View style={{ flex: 1 }}>
      <Screen>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}><Text style={{ color: t.text, fontSize: 28, ...H }}>Historial</Text></View>
          <View style={{ flexDirection: 'row', gap: 8 }}><Pressable onPress={() => navigation.navigate('Subir')} style={{ height: 44, paddingHorizontal: 16, borderRadius: 22, backgroundColor: t.accent, justifyContent: 'center' }}><Text style={{ color: t.onAccent, fontFamily: ff('700'), fontSize: 14 }}>+ Subir</Text></Pressable><Circle onPress={() => setFilter(true)}><Icon name="chart" size={20} color={t.text} /></Circle></View>
        </View>
        <SegTabs options={[['Semana', 'Semana'], ['Mes', 'Mes'], ['Año', 'Año']]} value={p} onChange={(v: any) => { setP(v); setOff(0); }} />
        <View style={{ borderRadius: 26, overflow: 'hidden', padding: 20, gap: 14 }}>
          <Svg width="100%" height="100%" preserveAspectRatio="none" style={{ position: 'absolute', left: 0, top: 0, right: 0, bottom: 0 }}>
            <Defs><LinearGradient id="hh" x1="0" y1="0" x2="1" y2="1"><Stop offset="0" stopColor={t.accent} /><Stop offset="1" stopColor={mix(t.accent, '#000000', 0.5)} /></LinearGradient></Defs>
            <Rect width="100%" height="100%" fill="url(#hh)" />
            <SvgCircle cx="92%" cy="6%" r="90" fill="#FFFFFF" fillOpacity={0.1} />
            <SvgCircle cx="80%" cy="112%" r="110" fill="#000000" fillOpacity={0.14} />
          </Svg>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <View>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <Pressable onPress={() => setOff(off - 1)} hitSlop={10} style={{ transform: [{ rotate: '180deg' }] }}><Icon name="chevron" size={18} color={t.onAccent} /></Pressable>
                <Text style={{ color: t.onAccent, opacity: 0.9, fontSize: 13, fontFamily: ff('600'), letterSpacing: 0.4 }}>{String(d.head).toUpperCase()}</Text>
                <Pressable onPress={() => off < 0 && setOff(off + 1)} hitSlop={10} style={{ opacity: off < 0 ? 1 : 0.3 }}><Icon name="chevron" size={18} color={t.onAccent} /></Pressable>
              </View>
              <Text style={{ color: t.onAccent, fontSize: 44, lineHeight: 50, ...H }}>{d.km}</Text>
            </View>
            <Text style={{ color: t.onAccent, opacity: 0.9, fontSize: 13, fontFamily: ff('600') }}>{d.n}</Text>
          </View>
          <View style={{ alignSelf: 'flex-start', backgroundColor: 'rgba(255,255,255,0.22)', borderRadius: 14, paddingHorizontal: 12, paddingVertical: 6 }}><Text style={{ color: t.onAccent, fontSize: 12, fontFamily: ff('700') }}>{d.delta}</Text></View>
          <View style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', height: 118, gap: 8 }}>
            {d.bars.map(([l, v], i) => (
              <View key={p + i} style={{ flex: 1, alignItems: 'center', justifyContent: 'flex-end', height: '100%', gap: 4 }}>
                {v ? <Text style={{ color: t.onAccent, opacity: 0.9, fontSize: 10, fontFamily: ff('600') }}>{String(v).replace('.', ',')}</Text> : null}
                <View style={{ width: '100%', maxWidth: 40, height: Math.max(5, (v / max) * 70), borderRadius: 8, backgroundColor: t.onAccent, opacity: v ? (i === d.cur ? 1 : 0.62) : 0.25 }} />
                <Text style={{ fontSize: 10, color: t.onAccent, opacity: i === d.cur ? 1 : 0.75, fontFamily: ff(i === d.cur ? '700' : '400') }}>{l}</Text>
              </View>
            ))}
          </View>
        </View>
        <Section>Récords personales</Section>
        <View style={{ flexDirection: 'row', gap: 10 }}>
          {RECORDS.length === 0 ? <Txt muted>Cuando registres carreras, aquí verás tus récords.</Txt> : RECORDS.map(([k, v, w]) => <View key={k} style={{ flex: 1, padding: 12, borderRadius: 18, backgroundColor: t.accentSoft, gap: 2 }}><Text style={{ color: t.accentText, fontSize: 10, fontFamily: ff('600'), letterSpacing: 0.6 }}>{k.toUpperCase()}</Text><Text style={{ color: t.text, fontSize: 20, ...H }}>{v}</Text><Txt muted size={11}>{w}</Txt></View>)}
        </View>
        <Pressable onPress={() => (s.plus ? navigation.navigate('Analisis') : navigation.navigate('Plus'))} style={{ backgroundColor: t.dark ? '#F5F5F5' : '#0A0A0A', borderRadius: 18, padding: 14, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: '#E5192B', alignItems: 'center', justifyContent: 'center' }}><Icon name="flag" size={18} color="#fff" /></View>
          <View style={{ flex: 1 }}><Text style={{ color: t.dark ? '#0A0A0A' : '#fff', fontSize: 15, fontFamily: ff('700') }}>Carga de entrenamiento</Text><Text style={{ color: t.dark ? '#555' : '#bbb', fontSize: 13 }}>{s.plus ? 'Forma, fatiga y tendencia' : 'Mejora sin sobreentrenar'}</Text></View>
          {s.plus ? <Icon name="chevron" size={18} color={t.dark ? '#0A0A0A' : '#fff'} /> : <PlusChip />}
        </Pressable>
        <Section>Actividades recientes</Section>
        <View style={{ gap: 10 }}>
          {list.map((r: any) => (
            <Pressable key={r.id} onPress={() => navigation.navigate(r.kind === 'moto' ? 'MotoDetalle' : 'Resumen', { a: { ...r, title: r.t } })} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, backgroundColor: t.card, borderRadius: 20, borderWidth: 1, borderColor: t.border }}>
              <View style={{ width: 46, height: 46, borderRadius: 23, backgroundColor: t.accent, alignItems: 'center', justifyContent: 'center' }}>{r.kind === 'moto' ? <Pic name="moto" size={28} c={t.onAccent} d={t.accent} /> : <Icon name={r.kind === 'bike' ? 'bike' : 'run'} size={22} color={t.onAccent} />}</View>
              <View style={{ flex: 1, gap: 1 }}><Txt bold>{r.t}</Txt><Txt muted size={12}>{r.when || r.d}</Txt></View>
              <View style={{ alignItems: 'flex-end' }}><Text style={{ color: t.text, fontSize: 18, ...H }}>{fmtKm(Number(r.km) || 0)} <Text style={{ fontSize: 12, color: t.muted, fontFamily: ff('400') }}>km</Text></Text><Txt muted size={12}>{r.time}</Txt></View>
            </Pressable>
          ))}
          {list.length === 0 ? <Card><Txt muted>{s.uploads.length ? 'No hay actividades con este filtro.' : 'No hay carreras guardadas. Graba una o pulsa “+ Subir”.'}</Txt></Card> : null}
        </View>
      </Screen>
      <Sheet visible={filter} onClose={() => setFilter(false)} title="Filtrar actividades">
        <View style={{ flexDirection: 'row', gap: 8 }}>{(['Todas', 'Carrera', 'Series'] as const).map((m) => <Chip key={m} label={m} on={mode === m} onPress={() => { setMode(m); setFilter(false); }} />)}</View>
      </Sheet>
    </View>
  );
}
