import React from 'react';
import { Text, View } from 'react-native';
import { RankBadge } from '../RankBadge';
import { RANGOS, Deporte, kmOf, rankOf } from '../rangos';
import { fmtKm } from '../stats';
import { useApp } from '../theme';
import { Back, Card, H, Hero, Screen, Txt, ff } from '../ui';

const ON = (_t: any, a = 1) => ({ color: '#FFFFFF', opacity: a });

export default function Rangos({ navigation }: any) {
  const { t, s } = useApp();
  const ks = ['run', 'bike', 'moto'] as Deporte[];
  return (
    <Screen>
      <Back nav={navigation} title="Mis rangos" />
      <Hero dark style={{ alignItems: 'center', gap: 10 }}>
        <View style={{ flexDirection: 'row', gap: 10, alignItems: 'flex-end' }}>
          {ks.map((k) => <View key={k} style={{ alignItems: 'center', gap: 4 }}><RankBadge kind={k} tier={rankOf(kmOf(s.uploads, k), k).i} size={k === 'run' ? 86 : 72} /><Text style={{ ...ON(t, 0.9), fontSize: 11, fontFamily: ff('700') }}>{rankOf(kmOf(s.uploads, k), k).name}</Text></View>)}
        </View>
        <Text style={{ ...ON(t, 0.9), fontSize: 13, textAlign: 'center' }}>Cada deporte tiene sus propios rangos. Subes con los kilómetros reales que acumulas en cada uno.</Text>
      </Hero>
      {ks.map((k) => {
        const km = kmOf(s.uploads, k), r = rankOf(km, k), R = RANGOS[k];
        return (
          <View key={k} style={{ borderRadius: 26, backgroundColor: t.card, borderWidth: 1, borderColor: t.border, overflow: 'hidden' }}>
            <Hero dark style={{ borderRadius: 0, flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 16 }}>
              <View style={{ zIndex: 2 }}><RankBadge kind={k} tier={r.i} size={84} /></View>
              <View style={{ flex: 1, gap: 2, zIndex: 2 }}>
                <Text style={{ ...ON(t, 0.85), fontSize: 11, fontFamily: ff('600'), letterSpacing: 0.8 }}>{R.n.toUpperCase()}</Text>
                <Text style={{ color: '#FFFFFF', fontSize: 26, ...H }}>{r.name}</Text>
                <Text style={{ ...ON(t, 0.9), fontSize: 13 }}>{fmtKm(km)} km acumulados</Text>
              </View>
            </Hero>
            <View style={{ padding: 16, gap: 12 }}>
              <View style={{ gap: 6 }}>
                <View style={{ height: 12, borderRadius: 6, backgroundColor: t.accentSoft, overflow: 'hidden' }}><View style={{ width: `${Math.max(4, Math.min(100, r.pct))}%`, height: 12, borderRadius: 6, backgroundColor: t.accent }} /></View>
                <Txt muted size={13}>{r.next ? `Te faltan ${fmtKm(r.next.left)} km para ${r.next.name} (${r.next.at} km)` : '¡Has llegado al rango máximo!'}</Txt>
              </View>
              <View style={{ gap: 4 }}>
                {R.tiers.map((x, i) => (
                  <View key={x[1]} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 6, paddingHorizontal: 8, borderRadius: 14, backgroundColor: i === r.i ? t.accentSoft : 'transparent', opacity: i <= r.i ? 1 : 0.5 }}>
                    <View style={{ width: 34 }}><RankBadge kind={k} tier={i} size={30} /></View>
                    <Text style={{ flex: 1, color: i === r.i ? t.accentText : t.text, fontSize: 14, fontFamily: ff(i === r.i ? '700' : '400') }}>{x[1]}{i === r.i ? '  · tu rango' : ''}</Text>
                    <Txt muted size={12}>{i < r.i ? '✓' : x[0] + ' km'}</Txt>
                  </View>
                ))}
              </View>
            </View>
          </View>
        );
      })}
    </Screen>
  );
}
