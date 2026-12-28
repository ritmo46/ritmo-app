import React from 'react';
import { Text, View } from 'react-native';
import { Bike } from '../Avatar';
import { useApp } from '../theme';
import { Btn, Card, H, Hdr, Screen, Section, Txt } from '../ui';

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
      <Card style={{ alignItems: 'center', gap: 8, paddingVertical: 20 }}>
        <Bike size={96} />
        <Btn label="Grabar una salida en bici" onPress={() => navigation.navigate('Main', { screen: 'Grabar', params: { kind: 'bike' } })} />
      </Card>
      <View style={{ flexDirection: 'row', gap: 10 }}>
        {[['Salidas', String(list.length)], ['Kilómetros', f1(km)], ['Vel. media', f1(avg) + ' km/h']].map(([l, v]) => <Card key={l} style={{ flex: 1, padding: 12 }}><Txt muted size={12}>{l}</Txt><Text style={{ color: t.text, fontSize: 20, ...H }}>{v}</Text></Card>)}
      </View>
      <Section>Mis salidas</Section>
      {list.length === 0 ? <Card><Txt muted>No hay salidas en bici guardadas. Cuando grabes una, aparecerá aquí.</Txt></Card> : null}
      {list.map((a: any) => (
        <Card key={a.id} onPress={() => navigation.navigate('Resumen', { a: { ...a, title: a.t } })} style={{ gap: 4 }}>
          <Txt bold>{a.t}</Txt><Txt muted size={13}>{a.when} · {f1(a.km)} km · {a.pace}</Txt>
        </Card>
      ))}
    </Screen>
  );
}
