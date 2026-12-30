import React from 'react';
import { Text, View } from 'react-native';
import { badges, bestStreak, personalBests } from '../logros';
import { useApp } from '../theme';
import { Back, Bar, Card, H, Screen, Section, Txt, ff } from '../ui';

export default function Logros({ navigation }: any) {
  const { t, s } = useApp();
  const b = badges(s.uploads), pb = personalBests(s.uploads), got = b.filter((x) => x.done).length, streak = bestStreak(s.uploads);
  return (
    <Screen>
      <Back nav={navigation} title="Récords y logros" />
      <Card style={{ gap: 6, alignItems: 'center', paddingVertical: 18 }}>
        <Text style={{ color: t.accent, fontSize: 44, ...H }}>{got}/{b.length}</Text>
        <Txt muted size={13}>insignias conseguidas · mejor racha: {streak} {streak === 1 ? 'día' : 'días'}</Txt>
      </Card>
      <Section>Récords personales</Section>
      {pb.length === 0 ? <Card><Txt muted>Graba o sube una carrera para ver aquí tus mejores marcas.</Txt></Card> : (
        <Card style={{ paddingVertical: 4 }}>
          {pb.map((r, i) => (
            <View key={r.n} style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 12, borderBottomWidth: i < pb.length - 1 ? 1 : 0, borderBottomColor: t.border }}>
              <View style={{ flex: 1 }}><Txt bold size={14}>{r.n}</Txt><Txt muted size={12}>{r.d}</Txt></View>
              <Text style={{ color: t.text, fontSize: 17, fontFamily: ff('700') }}>{r.v}</Text>
            </View>
          ))}
        </Card>
      )}
      <Section>Insignias</Section>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
        {b.map((x) => (
          <Card key={x.id} style={{ width: '48%', gap: 6, alignItems: 'center', paddingVertical: 14, opacity: x.done ? 1 : 0.6, borderColor: x.done ? t.accent : t.border }}>
            <Text style={{ fontSize: 34, opacity: x.done ? 1 : 0.35 }}>{x.icon}</Text>
            <Txt bold size={14} style={{ textAlign: 'center' }}>{x.name}</Txt>
            <Txt muted size={11} style={{ textAlign: 'center' }}>{x.desc}</Txt>
            {x.done ? <Txt size={12} color={t.accentText} bold>¡Conseguida!</Txt> : <><Bar pct={x.pct * 100} h={5} /><Txt muted size={11}>{x.label}</Txt></>}
          </Card>
        ))}
      </View>
    </Screen>
  );
}
