import React from 'react';
import { Text, View } from 'react-native';
import { RANGOS, Deporte, kmOf, rankOf } from '../rangos';
import { fmtKm } from '../stats';
import { useApp } from '../theme';
import { Back, Bar, Card, H, Screen, Txt, ff } from '../ui';

export default function Rangos({ navigation }: any) {
  const { t, s } = useApp();
  return (
    <Screen>
      <Back nav={navigation} title="Mis rangos" />
      <Txt muted size={13}>Cada deporte tiene sus propios rangos. Subes según los kilómetros reales que acumulas en cada uno.</Txt>
      {(['run', 'bike', 'moto'] as Deporte[]).map((k) => {
        const km = kmOf(s.uploads, k), r = rankOf(km, k), R = RANGOS[k];
        return (
          <Card key={k} style={{ gap: 12 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
              <View style={{ width: 64, height: 64, borderRadius: 32, backgroundColor: t.accentSoft, borderWidth: 2, borderColor: t.accent, alignItems: 'center', justifyContent: 'center' }}><Text style={{ fontSize: 30 }}>{r.icon}</Text></View>
              <View style={{ flex: 1 }}>
                <Txt muted size={12}>{R.icon} {R.n}</Txt>
                <Text style={{ color: t.text, fontSize: 24, ...H }}>{r.name}</Text>
                <Txt muted size={13}>{fmtKm(km)} km acumulados</Txt>
              </View>
            </View>
            <Bar pct={r.pct} h={10} />
            <Txt muted size={13}>{r.next ? `Te faltan ${fmtKm(r.next.left)} km para ${r.next.icon} ${r.next.name} (${r.next.at} km)` : '¡Has llegado al rango máximo! 👑'}</Txt>
            <View style={{ gap: 2 }}>
              {R.tiers.map((x, i) => (
                <View key={x[1]} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 5, opacity: i <= r.i ? 1 : 0.45 }}>
                  <Text style={{ fontSize: 18, width: 26 }}>{x[2]}</Text>
                  <Text style={{ flex: 1, color: i === r.i ? t.accentText : t.text, fontSize: 14, fontFamily: ff(i === r.i ? '700' : '400') }}>{x[1]}{i === r.i ? '  · tu rango' : ''}</Text>
                  <Txt muted size={12}>{x[0]} km</Txt>
                </View>
              ))}
            </View>
          </Card>
        );
      })}
    </Screen>
  );
}
