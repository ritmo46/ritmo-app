import { BUILD } from '../version';
import React from 'react';
import { Pressable, View } from 'react-native';
import { ACCENTS, useApp } from '../theme';
import * as Speech from 'expo-speech';
import { Back, Btn, Card, Row, Screen, Segmented, Switch, Txt } from '../ui';

export default function Ajustes({ navigation }: any) {
  const { s, set, t } = useApp();
  const say = (g: 'f' | 'm') => Speech.speak('Hola, soy tu entrenador. Llevas un kilómetro a ritmo de cinco minutos veintitrés.', { language: 'es-ES', pitch: g === 'f' ? 1.15 : 0.75 });
  return (
    <Screen>
      <Back nav={navigation} title="Ajustes" />
      <Card style={{ gap: 12 }}>
        <Txt bold size={16}>Color de la app</Txt>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>{ACCENTS.map((a, i) => <Pressable key={a.name} onPress={() => set({ accent: i })} style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: a.c, borderWidth: s.accent === i ? 3 : 0, borderColor: t.text, alignItems: 'center', justifyContent: 'center' }} />)}</View>
      </Card>
      <Card>
        <Row title="Tema oscuro" right={<Switch on={s.dark} onChange={(v) => set({ dark: v })} />} />
        <Row title="Avisos de voz" sub="Ritmo y distancia al correr" right={<Switch on={s.voice} onChange={(v) => set({ voice: v })} />} />
        <Row title="Voz del entrenador" right={<Segmented options={[['f', 'Femenina'], ['m', 'Masculina']]} value={s.gender} onChange={(g) => { set({ gender: g }); say(g); }} />} />
        <Row title="Probar voz" right={<Btn label="Escuchar" onPress={() => say(s.gender)} style={{ height: 36, paddingHorizontal: 14 }} />} />
        <Row title="Unidades" right={<Segmented options={[['km', 'km'], ['mi', 'mi']]} value={s.units} onChange={(u) => set({ units: u })} />} />
        <Row title="Copia de seguridad en la nube" sub="Guarda tus carreras y recupéralas en otro móvil" onPress={() => navigation.navigate('Copia')} />
        <Row title="SOS y contacto de emergencia" sub={s.sos?.name ? 'Avisa a ' + s.sos.name + ' por WhatsApp' : 'Elige a quién avisar si te caes'} onPress={() => navigation.navigate('SOS')} />
        <Row title="Privacidad y datos" sub="Política, términos, borrar cuenta" onPress={() => navigation.navigate('Privacidad')} last />
      </Card>
      <Txt muted size={11} style={{ textAlign: 'center' }}>Versión de la app: {BUILD}</Txt>
      <Btn kind="ghost" label="Cerrar sesión" onPress={() => { set({ loggedIn: false }); navigation.reset({ index: 0, routes: [{ name: 'Welcome' }] }); }} />
    </Screen>
  );
}
