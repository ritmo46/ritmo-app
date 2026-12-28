import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { RealMap } from '../RealMap';
import { useApp } from '../theme';
import { Btn, Card, H, Input, Screen, SegTabs, Sheet, Txt, ff } from '../ui';

export default function Rutas({ navigation }: any) {
  const { t, s, set } = useApp();
  const [tab, setTab] = useState<'Guardadas' | 'Creadas'>('Guardadas');
  const [open, setOpen] = useState(false); const [name, setName] = useState(''); const [km, setKm] = useState('6');
  const all: any[] = s.routes || [];
  const list = all.filter((r) => (tab === 'Creadas') === !!r.mine);
  const del = (id: string) => set({ routes: all.filter((r) => r.id !== id) });
  return (
    <View style={{ flex: 1 }}>
      <Screen>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Text style={{ color: t.text, fontSize: 28, ...H }}>Rutas</Text>
          <Pressable onPress={() => setOpen(true)} style={{ height: 40, paddingHorizontal: 16, borderRadius: 20, backgroundColor: t.accent, flexDirection: 'row', alignItems: 'center', gap: 6 }}><Text style={{ color: t.onAccent, fontSize: 18, lineHeight: 20 }}>+</Text><Text style={{ color: t.onAccent, fontFamily: ff('700') }}>Crear ruta</Text></Pressable>
        </View>
        <SegTabs options={[['Guardadas', 'Guardadas'], ['Creadas', 'Creadas']]} value={tab} onChange={setTab} />
        {list.length === 0 ? (
          <Card style={{ gap: 8, alignItems: 'center', paddingVertical: 24 }}>
            <Text style={{ color: t.text, fontSize: 17, ...H }}>{tab === 'Guardadas' ? 'Aún no has guardado rutas' : 'Aún no has creado rutas'}</Text>
            <Txt muted size={13} style={{ textAlign: 'center' }}>{tab === 'Guardadas' ? 'Al terminar una carrera con GPS, pulsa “Guardar como ruta” para repetirla cuando quieras.' : 'Crea una ruta con su nombre y distancia para tenerla a mano.'}</Txt>
            {tab === 'Creadas' ? <Btn label="Crear ruta" onPress={() => setOpen(true)} /> : <Btn label="Grabar una carrera" onPress={() => navigation.navigate('Grabar')} />}
          </Card>
        ) : null}
        {list.map((r) => (
          <Card key={r.id} style={{ gap: 10, padding: 12 }}>
            {r.route ? <RealMap points={r.route} h={120} kind="run" avatarSize={30} radius={12} /> : null}
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
              <View style={{ flex: 1 }}><Txt bold size={16}>{r.n}</Txt><Txt muted size={13}>{r.d}</Txt></View>
              <Pressable onPress={() => del(r.id)}><Txt muted size={12} style={{ textDecorationLine: 'underline' }}>Eliminar</Txt></Pressable>
            </View>
          </Card>
        ))}
      </Screen>
      <Sheet visible={open} onClose={() => setOpen(false)} title="Crear ruta">
        <Input label="Nombre" value={name} onChangeText={setName} autoCapitalize="sentences" />
        <Input label="Distancia (km)" value={km} onChangeText={setKm} keyboardType="numeric" />
        <Btn label="Guardar ruta" onPress={() => { const k = parseFloat(km.replace(',', '.')) || 0; set({ routes: [{ id: 'm' + Date.now(), n: name || 'Mi ruta', km: k, d: `${String(k).replace('.', ',')} km`, mine: true }, ...all] }); setName(''); setOpen(false); setTab('Creadas'); }} />
      </Sheet>
    </View>
  );
}
