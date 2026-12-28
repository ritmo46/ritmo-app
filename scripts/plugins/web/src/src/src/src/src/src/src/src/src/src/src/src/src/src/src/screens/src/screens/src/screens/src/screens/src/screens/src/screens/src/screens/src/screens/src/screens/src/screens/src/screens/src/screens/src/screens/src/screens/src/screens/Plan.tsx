import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import * as Speech from 'expo-speech';
import { fmtKm, startOfWeek, weekKm } from '../stats';
import { useApp } from '../theme';
import { Bar, Btn, Card, H, Hdr, PlusChip, Screen, Txt, ff } from '../ui';

const DIAS = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];
// Plan semanal generado con tu volumen real de las últimas 4 semanas (+10 % de progresión).
const PATRON: [string, number, string][] = [['Libre', 0, ''], ['Rodaje suave', 0.2, 'Ritmo cómodo, puedes hablar'], ['Series', 0.18, 'Calienta 10 min, series y vuelta a la calma'], ['Libre', 0, ''], ['Rodaje suave', 0.2, 'Ritmo cómodo, puedes hablar'], ['Libre', 0, ''], ['Tirada larga', 0.42, 'Ritmo constante y suave']];
export default function Plan({ navigation }: any) {
  const { t, s } = useApp();
  const today = (new Date().getDay() + 6) % 7; const [sel, setSel] = useState(today);
  const w0 = startOfWeek(new Date()).getTime(); const DAY = 86400000;
  const past = [1, 2, 3, 4].map((i) => s.uploads.filter((u: any) => u.ts && u.ts >= w0 - i * 7 * DAY && u.ts < w0 - (i - 1) * 7 * DAY).reduce((a: number, u: any) => a + u.km, 0));
  const avg = past.reduce((a, b) => a + b, 0) / 4; const target = Math.max(10, Math.round(avg * 1.1));
  const done = weekKm(s.uploads);
  const total = done.reduce((a, b) => a + b, 0);
  const day = PATRON[sel]; const km = Math.round(day[1] * target * 10) / 10;
  return (
    <Screen>
      <Hdr nav={navigation} title="Plan de entrenamiento" right={<PlusChip />} />
      <Card style={{ gap: 8 }}><Text style={{ color: t.text, fontSize: 20, ...H }}>Plan de esta semana · {target} km</Text><Txt muted size={13}>{avg > 0 ? `Basado en tus últimas 4 semanas (${fmtKm(avg)} km de media) con un 10 % más.` : 'Aún no tienes historial: te proponemos un plan suave de inicio.'}</Txt><Bar pct={Math.min(100, (total / target) * 100)} h={8} /><View style={{ flexDirection: 'row', justifyContent: 'space-between' }}><Txt bold size={12}>{fmtKm(total)} de {target} km</Txt><Txt muted size={12}>{total >= target ? 'Objetivo cumplido' : `Faltan ${fmtKm(target - total)} km`}</Txt></View></Card>
      <Card style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        {DIAS.map((l, i) => { const ok = done[i] > 0; return <Pressable key={l} onPress={() => setSel(i)} style={{ alignItems: 'center', gap: 6 }}><Txt muted size={11}>{l}</Txt><View style={{ width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center', backgroundColor: i === sel ? t.accent : ok ? (t.dark ? '#F5F5F5' : '#0A0A0A') : 'transparent', borderWidth: i === sel || ok ? 0 : 1, borderColor: PATRON[i][1] ? t.accent : t.border }}><Text style={{ fontSize: 12, fontFamily: ff('700'), color: i === sel ? t.onAccent : ok ? (t.dark ? '#0A0A0A' : '#fff') : t.text }}>{ok ? '✓' : PATRON[i][1] ? Math.round(PATRON[i][1] * target) : '·'}</Text></View><Txt muted size={10}>{i === today ? 'Hoy' : PATRON[i][1] ? 'Salida' : 'Libre'}</Txt></Pressable>; })}
      </Card>
      <Card style={{ gap: 8 }}>
        <Txt muted size={12}>{sel === today ? 'Hoy' : 'Día seleccionado'}</Txt>
        <Text style={{ color: t.text, fontSize: 24, ...H }}>{km ? `${day[0]} · ${String(km).replace('.', ',')} km` : 'Descanso'}</Text>
        {km ? <><Txt muted size={13}>{day[2]}</Txt><Btn label="Empezar con entrenador de voz" onPress={() => { if (s.voice) Speech.speak('Empezamos el entrenamiento. Calienta durante diez minutos.', { language: 'es-ES', pitch: s.gender === 'f' ? 1.15 : 0.75 }); navigation.navigate('Main', { screen: 'Grabar' }); }} /></> : <Txt muted>Descansar también es entrenar.</Txt>}
      </Card>
    </Screen>
  );
}
