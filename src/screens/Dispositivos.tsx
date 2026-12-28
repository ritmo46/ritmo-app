import React from 'react';
import { Btn, Card, Hdr, Screen, Txt } from '../ui';
export default function Dispositivos({ navigation }: any) {
  return (
    <Screen>
      <Hdr nav={navigation} title="Importar de otro reloj" center />
      <Card style={{ gap: 10 }}>
        <Txt bold>Trae tus actividades de Garmin, Polar, Coros, Suunto o Apple Watch</Txt>
        <Txt muted size={13}>Exporta la actividad como archivo GPX desde la app de tu reloj y súbela aquí. Se añade a tu historial con su recorrido, distancia y tiempo reales.</Txt>
        <Btn label="Subir un archivo GPX" onPress={() => navigation.navigate('Subir')} />
      </Card>
      <Card style={{ gap: 4 }}><Txt bold>Pulsómetros Bluetooth</Txt><Txt muted size={13}>La conexión directa con pulsómetros llegará en una próxima versión.</Txt></Card>
    </Screen>
  );
}
