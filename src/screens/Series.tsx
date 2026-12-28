import React, { useEffect, useRef, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import * as Speech from 'expo-speech';
import { SERIES } from '../data';
import { Icon } from '../icons';
import { useApp } from '../theme';
import { Bar, Card, Circle, H, Txt, ff } from '../ui';
import { SafeAreaView } from 'react-native-safe-area-context';

const p2 = (n: number) => String(n).padStart(2, '0');
export default function Series({ navigation }: any) {
  const { t, s } = useApp();
  const [i, setI] = useState(0); const [left, setLeft] = useState(SERIES[0].secs); const [run, setRun] = useState(true); const [total, setTotal] = useState(0);
  const iRef = useRef(0); iRef.current = i;
  useEffect(() => {
    const id = setInterval(() => {
      if (!run) return;
      setTotal((x) => x + 1);
      setLeft((l) => {
        if (l > 1) return l - 1;
        const n = iRef.current + 1;
        if (n >= SERIES.length) { setRun(false); return 0; }
        setI(n); if (s.voice) Speech.speak(SERIES[n].n, { language: 'es-ES', pitch: s.gender === 'f' ? 1.15 : 0.75 });
        return SERIES[n].secs;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [run]);
  const step = SERIES[i]; const serie = step.kind === 'serie';
  const skip = () => { const n = Math.min(SERIES.length - 1, i + 1); setI(n); setLeft(SERIES[n].secs); };
  const meters = serie ? Math.round((left / step.secs) * 800) : Math.round(left / 6);
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: t.bg, padding: 20, gap: 14 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}><Circle onPress={() => navigation.goBack()}><Icon name="back" size={22} color={t.text} sw={2} /></Circle><Text style={{ color: t.text, fontSize: 18, ...H }}>Series 6 × 800 m</Text><Txt color={t.accent} bold>♥ 171</Txt></View>
      <View style={{ flexDirection: 'row', gap: 3 }}>{SERIES.map((x, k) => <View key={k} style={{ flex: x.secs > 200 ? 2 : 1, height: 8, borderRadius: 4, backgroundColor: k < i ? t.accent : k === i ? t.accentText : t.border, opacity: x.kind === 'serie' ? 1 : 0.7 }} />)}</View>
      <Card style={{ gap: 12, borderColor: serie ? t.accent : t.border }}>
        <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}><View style={{ backgroundColor: serie ? t.accent : t.border, borderRadius: 10, paddingHorizontal: 10, height: 22, justifyContent: 'center' }}><Text style={{ color: serie ? t.onAccent : t.text, fontSize: 11, fontFamily: ff('700') }}>{serie ? 'RÁPIDO' : step.kind === 'rec' ? 'SUAVE' : 'FASE'}</Text></View><Txt bold>{step.n}</Txt></View>
        <Txt muted size={13}>Te quedan</Txt>
        <Text style={{ color: t.text, fontSize: 64, ...H }}>{serie ? meters : `${Math.floor(left / 60)}:${p2(left % 60)}`}<Text style={{ fontSize: 22, color: t.muted }}>{serie ? ' m' : ''}</Text></Text>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}><View><Txt muted size={12}>Ritmo objetivo</Txt><Text style={{ color: t.text, fontSize: 22, ...H }}>{step.pace}</Text></View><View style={{ alignItems: 'flex-end' }}><Txt muted size={12}>Fase</Txt><Text style={{ color: t.text, fontSize: 22, ...H }}>{i + 1}/{SERIES.length}</Text></View></View>
      </Card>
      <View style={{ flexDirection: 'row', gap: 10 }}><View style={{ flex: 1 }}><Txt muted size={12}>Tiempo</Txt><Text style={{ color: t.text, fontSize: 20, ...H }}>{p2(Math.floor(total / 3600))}:{p2(Math.floor((total % 3600) / 60))}:{p2(total % 60)}</Text></View><View style={{ flex: 1 }}><Txt muted size={12}>Distancia</Txt><Text style={{ color: t.text, fontSize: 20, ...H }}>{(total * 0.0035).toFixed(2).replace('.', ',')} km</Text></View><View style={{ flex: 1 }}><Txt muted size={12}>Zona</Txt><Text style={{ color: t.text, fontSize: 20, ...H }}>{serie ? 'Z5' : 'Z2'}</Text></View></View>
      <View style={{ flex: 1 }} />
      <View style={{ flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center', paddingBottom: 20 }}>
        <Pressable onPress={skip} style={{ alignItems: 'center', gap: 6 }}><Circle size={64}><Icon name="chevron" size={22} color={t.text} /></Circle><Txt size={12}>Saltar fase</Txt></Pressable>
        <Pressable onPress={() => setRun(!run)} style={{ alignItems: 'center', gap: 6 }}><View style={{ width: 88, height: 88, borderRadius: 44, backgroundColor: t.accent, alignItems: 'center', justifyContent: 'center' }}><Text style={{ color: t.onAccent, fontSize: 30 }}>{run ? '❚❚' : '▶'}</Text></View><Txt size={12}>{run ? 'Pausar' : 'Reanudar'}</Txt></Pressable>
        <Pressable onPress={() => navigation.navigate('Resumen', { a: { title: 'Series 6 × 800 m', km: Math.max(0.1, Math.round(total * 0.0035 * 100) / 100), pace: '4:58 /km', time: `${p2(Math.floor(total / 60))}:${p2(total % 60)}`, when: 'Ahora', kind: 'run' } })} style={{ alignItems: 'center', gap: 6 }}><Circle size={64}><View style={{ width: 18, height: 18, borderRadius: 4, backgroundColor: t.text }} /></Circle><Txt size={12}>Terminar</Txt></Pressable>
      </View>
    </SafeAreaView>
  );
}
