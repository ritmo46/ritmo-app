import React, { useMemo, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Pic } from '../Pic';
import { Icon } from '../icons';
import { badges } from '../logros';
import { RankBadge } from '../RankBadge';
import { RANGOS, kmOf, rankOf, Deporte } from '../rangos';
import { fmtKm, secsOf } from '../stats';
import { useApp } from '../theme';
import { Card, H, Hdr, Hero, Screen, Txt, ff } from '../ui';

const MES = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
const MESF = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const tsOf = (a: any) => a.ts || Number(String(a.id || '').slice(1)) || 0;

// Tu año en Ritmo: kilómetros, mejor mes, deportes e insignias.
export default function Anio({ navigation }: any) {
  const { t, s } = useApp();
  const [year, setYear] = useState(new Date().getFullYear());
  const d = useMemo(() => {
    const all: any[] = s.uploads || [];
    const acts = all.filter((a) => tsOf(a) && new Date(tsOf(a)).getFullYear() === year);
    const months = Array(12).fill(0); const days = new Set<string>(); const by: Record<string, number> = { run: 0, bike: 0, moto: 0 };
    let km = 0, secs = 0, long: any = null;
    acts.forEach((a) => { const k = Number(a.km) || 0; const dt = new Date(tsOf(a)); months[dt.getMonth()] += k; km += k; secs += secsOf(a) || 0; days.add(dt.toDateString()); by[a.kind] = (by[a.kind] || 0) + k; if (!long || k > long.km) long = a; });
    const best = months.indexOf(Math.max(...months));
    return { acts, months, km, secs, days: days.size, by, long, best, max: Math.max(1, ...months) };
  }, [s.uploads, year]);
  const got = badges(s.uploads).filter((b) => b.done).length, totalB = badges(s.uploads).length;
  const hours = Math.floor(d.secs / 3600), mins = Math.round((d.secs % 3600) / 60);
  const sports: [string, string, string][] = [['run', 'Correr', 'run'], ['bike', 'Bici', 'bike'], ['moto', 'Moto', 'moto']];
  const sum = Math.max(0.001, d.by.run + d.by.bike + d.by.moto);
  const tile = (l: string, v: string, sub?: string) => (
    <View key={l} style={{ width: '48%', flexGrow: 1, backgroundColor: t.accentSoft, borderRadius: 20, padding: 14, gap: 2 }}>
      <Text style={{ color: t.accentText, fontSize: 11, fontFamily: ff('600'), letterSpacing: 0.6 }}>{l.toUpperCase()}</Text>
      <Text style={{ color: t.text, fontSize: 24, ...H }}>{v}</Text>
      {sub ? <Txt muted size={12}>{sub}</Txt> : null}
    </View>
  );
  return (
    <Screen>
      <Hdr nav={navigation} title="Tu año" center />
      <Hero dark>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Pressable onPress={() => setYear(year - 1)} hitSlop={10} style={{ transform: [{ scaleX: -1 }] }}><Icon name="chevron" size={20} color="#fff" /></Pressable>
          <Text style={{ color: '#fff', fontSize: 14, letterSpacing: 2, fontFamily: ff('700') }}>RITMO {year}</Text>
          <Pressable onPress={() => year < new Date().getFullYear() && setYear(year + 1)} hitSlop={10} style={{ opacity: year < new Date().getFullYear() ? 1 : 0.25 }}><Icon name="chevron" size={20} color="#fff" /></Pressable>
        </View>
        <View>
          <Text style={{ color: '#fff', fontSize: 64, lineHeight: 70, ...H }}>{fmtKm(d.km)}<Text style={{ fontSize: 22, opacity: 0.8 }}> km</Text></Text>
          <Text style={{ color: '#fff', opacity: 0.85, fontSize: 14 }}>{d.acts.length ? `${d.acts.length} ${d.acts.length === 1 ? 'salida' : 'salidas'} · ${hours} h ${mins} min en marcha` : 'Aún no hay actividades este año'}</Text>
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 5, height: 92 }}>
          {d.months.map((v, i) => (
            <View key={i} style={{ flex: 1, alignItems: 'center', justifyContent: 'flex-end', gap: 4, height: '100%' }}>
              <View style={{ width: '100%', height: Math.max(4, (v / d.max) * 64), borderRadius: 6, backgroundColor: i === d.best && v > 0 ? t.accent : 'rgba(255,255,255,0.35)' }} />
              <Text style={{ color: '#fff', opacity: i === d.best && v > 0 ? 1 : 0.6, fontSize: 9, fontFamily: ff(i === d.best && v > 0 ? '700' : '400') }}>{MES[i][0]}</Text>
            </View>
          ))}
        </View>
      </Hero>
      {d.acts.length ? (<>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
          {tile('Mejor mes', MESF[d.best].charAt(0).toUpperCase() + MESF[d.best].slice(1), `${fmtKm(d.months[d.best])} km`)}
          {tile('Días activos', String(d.days), d.days === 1 ? 'día' : 'días')}
          {d.long ? tile('Salida más larga', fmtKm(d.long.km) + ' km', d.long.t || '') : null}
          {tile('Media por salida', fmtKm(d.km / d.acts.length) + ' km')}
        </View>
        <Card style={{ gap: 12, borderRadius: 24 }}>
          <Text style={{ color: t.text, fontSize: 18, ...H }}>Tus deportes</Text>
          <View style={{ flexDirection: 'row', height: 14, borderRadius: 7, overflow: 'hidden', backgroundColor: t.border }}>
            {sports.map(([k], i) => d.by[k] > 0 ? <View key={k} style={{ flex: d.by[k] / sum, backgroundColor: i === 0 ? t.accent : i === 1 ? '#2563EB' : '#EA580C' }} /> : null)}
          </View>
          {sports.map(([k, l, pic], i) => (
            <View key={k} style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <View style={{ width: 38, height: 38, borderRadius: 19, backgroundColor: t.accentSoft, alignItems: 'center', justifyContent: 'center' }}>{k === 'run' ? <Icon name="run" size={20} color={t.accent} /> : <Pic name={pic} size={24} />}</View>
              <Txt bold style={{ flex: 1 }}>{l}</Txt><Txt muted>{fmtKm(d.by[k])} km · {Math.round((d.by[k] / sum) * 100)} %</Txt>
            </View>
          ))}
        </Card>
      </>) : null}
      <Card style={{ gap: 12, borderRadius: 24 }}>
        <Text style={{ color: t.text, fontSize: 18, ...H }}>Tus rangos</Text>
        <View style={{ flexDirection: 'row', justifyContent: 'space-around' }}>
          {(['run', 'bike', 'moto'] as Deporte[]).map((k) => { const r = rankOf(kmOf(s.uploads, k), k); return <View key={k} style={{ alignItems: 'center', gap: 4 }}><RankBadge kind={k} tier={r.i} size={64} /><Txt bold size={13}>{r.name}</Txt></View>; })}
        </View>
      </Card>
      <Card onPress={() => navigation.navigate('Logros')} style={{ flexDirection: 'row', alignItems: 'center', gap: 14, borderRadius: 24 }}>
        <View style={{ width: 54, height: 54, borderRadius: 27, backgroundColor: t.accentSoft, alignItems: 'center', justifyContent: 'center' }}><Pic name="trophy" size={32} /></View>
        <View style={{ flex: 1 }}><Txt bold size={16}>{got} de {totalB} insignias</Txt><Txt muted size={13}>Toca para ver todos tus logros</Txt></View>
        <Icon name="chevron" size={18} color={t.muted} />
      </Card>
    </Screen>
  );
}
