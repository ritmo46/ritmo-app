import React from 'react';
import { Text, View } from 'react-native';
import { Pic } from '../Pic';
import { useApp } from '../theme';
import { Btn, Card, Hdr, PageHero, Screen, Txt } from '../ui';
export default function Dispositivos({ navigation }: any) {
  const { t } = useApp();
  return (
    <Screen>
      <Hdr nav={navigation} title="Importar de otro reloj" center />
      <PageHero label="Tus relojes" sub="Garmin, Polar, Coros, Suunto o Apple Watch" pic="watch" action={{ label: 'Subir un archivo GPX', onPress: () => navigation.navigate('Subir') }} />
      <Card style={{ gap: 12 }}>
        {[['1', 'Exporta la actividad como GPX', 'Desde la app de tu reloj.'], ['2', 'Súbela aquí', 'Pulsa el botón de arriba y elige el archivo.'], ['3', 'Listo', 'Se añade a tu historial con recorrido, distancia y tiempo reales.']].map(([n, a, b]) => (
          <View key={n} style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}>
            <View style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: t.accentSoft, alignItems: 'center', justifyContent: 'center' }}><Text style={{ color: t.accentText, fontWeight: '700' }}>{n}</Text></View>
            <View style={{ flex: 1 }}><Txt bold>{a}</Txt><Txt muted size={13}>{b}</Txt></View>
          </View>
        ))}
      </Card>
      <Card style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}>
        <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: t.accentSoft, alignItems: 'center', justifyContent: 'center' }}><Pic name="heart" size={26} /></View>
        <View style={{ flex: 1 }}><Txt bold>Pulsómetros Bluetooth</Txt><Txt muted size={13}>La conexión directa llegará en una próxima versión.</Txt></View>
      </Card>
    </Screen>
  );
}
