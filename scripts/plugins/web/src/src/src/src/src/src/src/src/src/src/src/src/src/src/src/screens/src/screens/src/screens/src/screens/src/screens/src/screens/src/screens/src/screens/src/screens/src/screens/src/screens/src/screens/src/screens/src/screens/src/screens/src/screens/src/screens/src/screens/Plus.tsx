import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Icon } from '../icons';
import { useApp } from '../theme';
import { BILLING_ENABLED } from '../config';
import { Btn, Card, Circle, H, PlusChip, Txt, ff } from '../ui';

const FEATS = ['Planes de entrenamiento personalizados', 'Análisis de ritmo y de carga', 'Entrenador de voz en vivo', 'Rutas sugeridas para cada salida', 'Retos y rankings de club exclusivos'];
export default function Plus({ navigation }: any) {
  const { t, s, set } = useApp();
  const [plan, setPlan] = useState<'y' | 'm'>('y'); const [rest, setRest] = useState('');
  const buy = () => { set({ plus: true }); navigation.goBack(); };
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: t.bg, padding: 20, gap: 14 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}><Circle onPress={() => navigation.goBack()}><Text style={{ color: t.text, fontSize: 20 }}>×</Text></Circle><Pressable onPress={() => { setRest('Buscando compras…'); setTimeout(() => { set({ plus: true }); setRest('Compra encontrada: Plus anual activado'); setTimeout(() => navigation.goBack(), 900); }, 900); }}><Txt bold size={13}>Restaurar compra</Txt></Pressable></View>
      <View style={{ alignSelf: 'flex-start' }}><View style={{ backgroundColor: t.accent, borderRadius: 12, paddingHorizontal: 10, height: 24, justifyContent: 'center' }}><Text style={{ color: t.onAccent, fontSize: 12, fontFamily: ff('700') }}>RITMO PLUS</Text></View></View>
      <Text style={{ color: t.text, fontSize: 30, ...H }}>Corre con más datos y mejor guía</Text>
      <Txt muted>Planes de entrenamiento, análisis de carga y un entrenador de voz en cada salida.</Txt>
      <View style={{ gap: 12 }}>{FEATS.map((f, i) => <View key={f} style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}><View style={{ width: 28, height: 28, borderRadius: 8, borderWidth: 1, borderColor: t.border, alignItems: 'center', justifyContent: 'center' }}><Icon name={(['flag', 'chart', 'mic', 'routes', 'heart'] as const)[i]} size={15} color={t.text} /></View><Txt bold size={14}>{f}</Txt></View>)}</View>
      <View style={{ flex: 1 }} />
      {BILLING_ENABLED ? (<>
      {([['y', 'Anual', '3,33 € al mes', '39,99 € / año', 'Ahorra 40 %'], ['m', 'Mensual', 'Sin permanencia', '5,59 € / mes', '']] as const).map(([k, n, sub, pr, tag]) => (
        <Pressable key={k} onPress={() => setPlan(k)} style={{ borderWidth: 2, borderColor: plan === k ? t.accent : t.border, backgroundColor: plan === k ? t.accentSoft : t.card, borderRadius: 16, padding: 14, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <View style={{ width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: plan === k ? t.accent : t.muted, alignItems: 'center', justifyContent: 'center' }}>{plan === k ? <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: t.accent }} /> : null}</View>
          <View style={{ flex: 1 }}><View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}><Txt bold>{n}</Txt>{tag ? <View style={{ backgroundColor: t.accent, borderRadius: 8, paddingHorizontal: 6, height: 18, justifyContent: 'center' }}><Text style={{ color: t.onAccent, fontSize: 10, fontFamily: ff('700') }}>{tag}</Text></View> : null}</View><Txt muted size={12}>{sub}</Txt></View><Txt bold>{pr}</Txt>
        </Pressable>))}
      </>) : (<Card style={{ gap: 6, borderColor: t.accent, borderWidth: 2 }}><Txt bold size={16}>Plus gratis durante el lanzamiento</Txt><Txt muted size={13}>Sin coste, sin tarjeta y sin permanencia. Disfruta de todas las funciones Plus.</Txt></Card>)}
      {rest ? <Txt color="#22C55E" size={13} style={{ textAlign: 'center' }}>{rest}</Txt> : null}
      <Btn label={s.plus ? 'Plus activo' : BILLING_ENABLED ? 'Empezar 7 días gratis' : 'Activar Plus gratis'} onPress={buy} />
      {BILLING_ENABLED ? <Txt muted size={11} style={{ textAlign: 'center' }}>Después, {plan === 'y' ? '39,99 € al año' : '5,59 € al mes'}. Cancela cuando quieras desde Google Play.</Txt> : null}
    </SafeAreaView>
  );
}
