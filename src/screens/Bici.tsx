import React from 'react';
import { Text, View } from 'react-native';
import { Bike } from '../Avatar';
import { useApp } from '../theme';
import { Btn, Card, H, Hdr, Screen, Section, Txt, PageHero } from '../ui';

const f1 = (n: number) => n.toFixed(1).replace('.', ',');

// Apartado de bicicleta: totales, botón para grabar y la lista de salidas.
export default function BiciHome({ navigation }: any) {
  const { t, s } = useApp();
  const list = s.uploads.filter((a: any) => a.kind === 'bike');
  const km = list.reduce((a: number, r: any) => a + (r.km || 0), 0);
  const secs = list.reduce((a: number, r: any) => a + (r.secs || 0), 0);
  const avg = secs > 0 ? km / (secs / 3600) : 0;
  return (
    <Screen>
      <Hdr nav={navigation} title="Bicicleta" center />
      <PageHero label="Bicicleta" big={f1(km)} unit="km" sub={list.length ? `${list.length} ${list.length === 1 ? 'salida guardada' : 'salidas guardadas'}` : 'Aún no tienes salidas'} emoji={<View style={{ width: 96, height: 96, borderRadius: 48, backgroundColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center' }}><Bike size={64} /></View>} stats={[['Salidas', String(list.length)], ['Kilómetros', f1(km)], ['Vel. media', f1(avg) + ' km/h']]} action={{ label: 'Grabar una salida en bici', onPress: () => navigation.navigate('Main', { screen: 'Grabar', params: { kind: 'bike' } }) }} />
      <Section>Mis salidas</Section>
      {list.length === 0 ? <Card><Txt muted>No hay salidas en bici guardadas. Cuando grabes una, aparecerá aquí.</Txt></Card> : null}
      {list.map((a: any) => (
        <Card key={a.id} onPress={() => navigation.navigate('Resumen', { a: { ...a, title: a.t } })} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12 }}>
          <View style={{ width: 46, height: 46, borderRadius: 23, backgroundColor: t.accentSoft, alignItems: 'center', justifyContent: 'center' }}><Text style={{ fontSize: 22 }}>🚴</Text></View>
          <View style={{ flex: 1, gap: 2 }}><Txt bold>{a.t}</Txt><Txt muted size={13}>{a.when} · {f1(a.km)} km · {a.pace}</Txt></View>
          <Text style={{ color: t.accent, fontSize: 18, ...H }}>{f1(a.km)}<Text style={{ fontSize: 11 }}> km</Text></Text>
        </Card>
      ))}
    </Screen>
  );
}
