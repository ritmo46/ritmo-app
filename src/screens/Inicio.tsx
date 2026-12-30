import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Icon } from '../icons';
import { Ini } from '../Avatar';
import { RealMap } from '../RealMap';
import { fmtKm, weekKm } from '../stats';
import { useApp } from '../theme';
import { RankBadge } from '../RankBadge';
import { kmOf, rankOf } from '../rangos';
import { Btn, Card, H, Screen, Sheet, Title, Txt } from '../ui';

const DIAS = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];
export default function Inicio({ navigation }: any) {
  const { t, s } = useApp();
  const [bell, setBell] = useState(false);
  const wk = weekKm(s.uploads); const tot = wk.reduce((a, b) => a + b, 0);
  const name = s.fullName || s.name;
  const ini = name.split(' ').map((x) => x[0]).join('').slice(0, 2).toUpperCase();
  return (
    <View style={{ flex: 1 }}>
      <Screen>
        <Title after={<Pressable onPress={() => navigation.navigate('Rangos')} style={{ flexDirection: 'row', alignItems: 'center', gap: 2 }}>{(['run', 'bike', 'moto'] as const).map((k) => <RankBadge key={k} kind={k} tier={rankOf(kmOf(s.uploads as any, k), k).i} size={34} />)}</Pressable>} right={<Pressable onPress={() => setBell(true)} style={{ width: 44, height: 44, borderRadius: 22, borderWidth: 1, borderColor: t.border, backgroundColor: t.card, alignItems: 'center', justifyContent: 'center' }}><Icon name="bell" size={22} color={t.text} /></Pressable>}>Ritmo</Title>
        <Card>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <View><Txt muted size={12}>Esta semana</Txt><Text style={{ color: t.text, fontSize: 28, ...H }}>{fmtKm(tot)} km</Text></View>
            <View style={{ flexDirection: 'row', gap: 8 }}>{DIAS.map((d, i) => <View key={i} style={{ alignItems: 'center', gap: 4 }}><View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: wk[i] ? t.accent : t.border }} /><Txt muted size={10}>{d}</Txt></View>)}</View>
          </View>
        </Card>
        {!s.plus ? <Card style={{ backgroundColor: t.accent, borderColor: t.accent }}><View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}><View style={{ flex: 1 }}><Text style={{ color: t.onAccent, fontWeight: '700', fontSize: 16 }}>Prueba Plus gratis</Text><Text style={{ color: t.onAccent, opacity: 0.85, fontSize: 13 }}>Planes y análisis avanzado</Text></View><Btn label="Probar" onPress={() => navigation.navigate('Plus')} style={{ height: 40, backgroundColor: '#fff' }} textColor="#0A0A0A" /></View></Card> : null}
        {s.uploads.length === 0 ? (
          <Card style={{ gap: 10, alignItems: 'center', paddingVertical: 28 }}>
            <Text style={{ color: t.text, fontSize: 18, ...H }}>No hay carreras guardadas</Text>
            <Txt muted size={13} style={{ textAlign: 'center' }}>Graba tu primera carrera con el GPS o sube una que ya hayas hecho.</Txt>
            <Btn label="Grabar una carrera" onPress={() => navigation.navigate('Grabar')} />
            <Btn kind="ghost" label="Subir una actividad" onPress={() => navigation.navigate('Subir')} />
          </Card>
        ) : s.uploads.map((a: any) => (
          <Card key={a.id} onPress={() => navigation.navigate(a.kind === 'moto' ? 'MotoDetalle' : 'Resumen', { a: { ...a, title: a.t } })} style={{ gap: 12 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <Ini text={ini} bg={t.accentSoft} color={t.accentText} />
              <View style={{ flex: 1 }}><Txt bold>{name}</Txt><Txt muted size={12}>{a.when} · {a.t}</Txt></View>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}><Icon name={a.kind === 'run' ? 'run' : a.kind === 'moto' ? 'routes' : 'bike'} size={14} color={t.muted} /><Txt muted size={12}>{a.kind === 'run' ? 'Carrera' : a.kind === 'moto' ? 'Moto' : 'Bici'}</Txt></View>
            </View>
            {a.route ? <RealMap points={a.route} h={170} kind={a.kind} avatarSize={44} radius={14} /> : null}
            <View style={{ flexDirection: 'row' }}>
              {[['Distancia', String(a.km).replace('.', ',') + ' km'], [a.kind === 'run' ? 'Ritmo' : 'Velocidad', a.pace], ['Tiempo', a.time]].map(([l, v]) => <View key={l} style={{ flex: 1 }}><Txt muted size={12}>{l}</Txt><Txt bold size={15}>{v}</Txt></View>)}
            </View>
          </Card>
        ))}
      </Screen>
      <Sheet visible={bell} onClose={() => setBell(false)} title="Notificaciones">
        <Txt muted>No tienes notificaciones. Aquí aparecerán los avisos de tus retos y actividades.</Txt>
        <Btn label="Cerrar" onPress={() => setBell(false)} />
      </Sheet>
    </View>
  );
}
