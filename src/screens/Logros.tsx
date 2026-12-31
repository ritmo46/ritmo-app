import React from 'react';
import { Pic } from '../Pic';
import { Text, View } from 'react-native';
import { badges, bestStreak, personalBests } from '../logros';
import { useApp } from '../theme';
import { Back, Card, H, Hero, Screen, Section, Txt, ff } from '../ui';

export default function Logros({ navigation }: any) {
  const { t, s } = useApp();
  const b = badges(s.uploads), pb = personalBests(s.uploads), got = b.filter((x) => x.done).length, streak = bestStreak(s.uploads);
  return (
    <Screen>
      <Back nav={navigation} title="Récords y logros" />
      <Hero>
        <View style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between' }}>
          <View>
            <Text style={{ color: t.onAccent, opacity: 0.85, fontSize: 12, fontFamily: ff('600'), letterSpacing: 0.8 }}>INSIGNIAS CONSEGUIDAS</Text>
            <Text style={{ color: t.onAccent, fontSize: 52, lineHeight: 58, ...H }}>{got}<Text style={{ fontSize: 24, opacity: 0.8 }}>/{b.length}</Text></Text>
          </View>
          <View style={{ backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 16, paddingVertical: 8, paddingHorizontal: 14, alignItems: 'center' }}>
            <Text style={{ color: t.onAccent, fontSize: 22, ...H }}>{streak}</Text>
            <Text style={{ color: t.onAccent, opacity: 0.85, fontSize: 11 }}>mejor racha ({streak === 1 ? 'día' : 'días'})</Text>
          </View>
        </View>
        <View style={{ height: 10, borderRadius: 5, backgroundColor: 'rgba(255,255,255,0.25)', overflow: 'hidden' }}><View style={{ width: `${b.length ? (got / b.length) * 100 : 0}%`, height: 10, backgroundColor: t.onAccent }} /></View>
      </Hero>
      <Section>Récords personales</Section>
      {pb.length === 0 ? <Card><Txt muted>Graba o sube una carrera para ver aquí tus mejores marcas.</Txt></Card> : (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
          {pb.map((r) => (
            <View key={r.n} style={{ width: '48%', flexGrow: 1, backgroundColor: t.accentSoft, borderRadius: 20, padding: 14, gap: 2 }}>
              <Text style={{ color: t.accentText, fontSize: 11, fontFamily: ff('600'), letterSpacing: 0.6 }}>{r.n.toUpperCase()}</Text>
              <Text style={{ color: t.text, fontSize: 24, ...H }}>{r.v}</Text>
              <Txt muted size={12}>{r.d}</Txt>
            </View>
          ))}
        </View>
      )}
      <Section>Insignias</Section>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
        {b.map((x) => (
          <View key={x.id} style={{ width: '48%', flexGrow: 1, gap: 6, alignItems: 'center', paddingVertical: 16, paddingHorizontal: 10, borderRadius: 22, borderWidth: x.done ? 2 : 1, borderColor: x.done ? t.accent : t.border, backgroundColor: x.done ? t.accentSoft : t.card }}>
            <View style={{ width: 64, height: 64, borderRadius: 32, backgroundColor: x.done ? t.accent : t.input, alignItems: 'center', justifyContent: 'center' }}><Pic name={'b_' + x.id} size={40} c={x.done ? t.onAccent : t.muted} d={x.done ? t.accent : t.input} /></View>
            <Txt bold size={14} style={{ textAlign: 'center' }}>{x.name}</Txt>
            <Txt muted size={11} style={{ textAlign: 'center' }}>{x.desc}</Txt>
            {x.done ? <View style={{ backgroundColor: t.accent, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 4 }}><Text style={{ color: t.onAccent, fontSize: 12, fontFamily: ff('700') }}>¡Conseguida!</Text></View> : <View style={{ width: '100%', gap: 4, alignItems: 'center' }}><View style={{ width: '100%', height: 6, borderRadius: 3, backgroundColor: t.border, overflow: 'hidden' }}><View style={{ width: `${Math.max(3, x.pct * 100)}%`, height: 6, backgroundColor: t.accent }} /></View><Txt muted size={11}>{x.label}</Txt></View>}
          </View>
        ))}
      </View>
    </Screen>
  );
}
