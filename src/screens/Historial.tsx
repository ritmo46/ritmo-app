import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { period, records } from '../stats';
import { Icon } from '../icons';
import { useApp } from '../theme';
import { Card, Circle, Chip, H, PlusChip, Screen, SegTabs, Sheet, Txt, ff, Section } from '../ui';

export default function Historial({ navigation }: any) {
  const { t, s } = useApp();
  const [p, setP] = useState<'Semana' | 'Mes' | 'Año'>('Mes');
  const [filter, setFilter] = useState(false);
  const [mode, setMode] = useState<'Todas' | 'Carrera' | 'Series'>('Todas');
  const d = period(s.uploads, p); const RECORDS = records(s.uploads); const max = Math.max(...d.bars.map((b) => b[1]), 1);
  const list = s.uploads.filter((r: any) => r.kind !== 'moto').filter((r) => mode === 'Todas' || (mode === 'Series' ? /Series/.test(r.t) : !/Series/.test(r.t)));
  return (
    <View style={{ flex: 1 }}>
      <Screen>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}><Text style={{ color: t.text, fontSize: 28, ...H }}>{s.plus ? 'Análisis' : 'Historial'}</Text>{s.plus ? <PlusChip /> : null}</View>
          <View style={{ flexDirection: 'row', gap: 8 }}><Pressable onPress={() => navigation.navigate('Subir')} style={{ height: 44, paddingHorizontal: 16, borderRadius: 22, backgroundColor: t.accent, justifyContent: 'center' }}><Text style={{ color: t.onAccent, fontFamily: ff('700'), fontSize: 14 }}>+ Subir</Text></Pressable><Circle onPress={() => setFilter(true)}><Icon name="chart" size={20} color={t.text} /></Circle></View>
        </View>
        <SegTabs options={[['Semana', 'Semana'], ['Mes', 'Mes'], ['Año', 'Año']]} value={p} onChange={setP} />
        <Card style={{ gap: 12 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <View><Txt muted size={12}>{d.head}</Txt><Text style={{ color: t.text, fontSize: 32, ...H }}>{d.km}</Text></View>
            <View style={{ alignItems: 'flex-end', gap: 6 }}><View style={{ backgroundColor: t.accentSoft, borderRadius: 12, paddingHorizontal: 10, height: 24, justifyContent: 'center' }}><Text style={{ color: t.accentText, fontSize: 12, fontFamily: ff('600') }}>{d.delta}</Text></View><Txt muted size={12}>{d.n}</Txt></View>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', height: 118, gap: 8 }}>
            {d.bars.map(([l, v], i) => (
              <View key={p + i} style={{ flex: 1, alignItems: 'center', justifyContent: 'flex-end', height: '100%', gap: 4 }}>
                {v ? <Txt muted size={10}>{String(v).replace('.', ',')}</Txt> : null}
                <View style={{ width: '100%', maxWidth: 40, height: Math.max(4, (v / max) * 76), borderRadius: 8, backgroundColor: i === d.cur ? t.accent : v ? (t.dark ? '#F5F5F5' : '#0A0A0A') : t.border }} />
                <Text style={{ fontSize: 10, color: i === d.cur ? t.text : t.muted, fontFamily: ff(i === d.cur ? '700' : '400') }}>{l}</Text>
              </View>
            ))}
          </View>
        </Card>
        <Section>Récords personales</Section>
        <View style={{ flexDirection: 'row', gap: 10 }}>
          {RECORDS.length === 0 ? <Txt muted>Cuando registres carreras, aquí verás tus récords.</Txt> : RECORDS.map(([k, v, w]) => <Card key={k} style={{ flex: 1, padding: 12 }}><Txt muted size={12}>{k}</Txt><Text style={{ color: t.text, fontSize: 18, ...H }}>{v}</Text><Txt muted size={11}>{w}</Txt></Card>)}
        </View>
        <Pressable onPress={() => (s.plus ? navigation.navigate('Analisis') : navigation.navigate('Plus'))} style={{ backgroundColor: t.dark ? '#F5F5F5' : '#0A0A0A', borderRadius: 18, padding: 14, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: '#E5192B', alignItems: 'center', justifyContent: 'center' }}><Icon name="flag" size={18} color="#fff" /></View>
          <View style={{ flex: 1 }}><Text style={{ color: t.dark ? '#0A0A0A' : '#fff', fontSize: 15, fontFamily: ff('700') }}>Carga de entrenamiento</Text><Text style={{ color: t.dark ? '#555' : '#bbb', fontSize: 13 }}>{s.plus ? 'Forma, fatiga y tendencia' : 'Mejora sin sobreentrenar'}</Text></View>
          {s.plus ? <Icon name="chevron" size={18} color={t.dark ? '#0A0A0A' : '#fff'} /> : <PlusChip />}
        </Pressable>
        <Section>Actividades recientes</Section>
        <Card style={{ paddingVertical: 4 }}>
          {list.map((r, i) => (
            <Pressable key={r.id} onPress={() => navigation.navigate('Resumen', { a: { ...(r as any), title: r.t } })} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, borderBottomWidth: i < list.length - 1 ? 1 : 0, borderBottomColor: t.border }}>
              <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: t.accentSoft, alignItems: 'center', justifyContent: 'center' }}><Icon name="run" size={18} color={t.accentText} /></View>
              <View style={{ flex: 1 }}><Txt bold>{r.t}</Txt><Txt muted size={13}>{r.d}</Txt></View><Icon name="chevron" size={18} color={t.muted} />
            </Pressable>
          ))}
          {list.length === 0 ? <Txt muted style={{ padding: 12 }}>{s.uploads.length ? 'No hay actividades con este filtro.' : 'No hay carreras guardadas. Graba una o pulsa “+ Subir”.'}</Txt> : null}
        </Card>
      </Screen>
      <Sheet visible={filter} onClose={() => setFilter(false)} title="Filtrar actividades">
        <View style={{ flexDirection: 'row', gap: 8 }}>{(['Todas', 'Carrera', 'Series'] as const).map((m) => <Chip key={m} label={m} on={mode === m} onPress={() => { setMode(m); setFilter(false); }} />)}</View>
      </Sheet>
    </View>
  );
}
