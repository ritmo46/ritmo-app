import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { RealMap } from '../RealMap';
import { useApp } from '../theme';
import { Btn, Card, H, Screen, SegTabs, Sheet, Txt, ff } from '../ui';

export default function Rutas({ navigation }: any) {
  const { t, s, set } = useApp();
  const [tab, setTab] = useState<'Guardadas' | 'Creadas'>('Guardadas');
  const all: any[] = s.routes || [];
  const list = all.filter((r) => (tab === 'Creadas') === !!r.mine);
  const [sel, setSel] = useState<any>(null); const [rk, setRk] = useState(0);
  const del = (id: string) => set({ routes: all.filter((r) => r.id !== id) });
  return (
    <View style={{ flex: 1 }}>
      <Screen>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Text style={{ color: t.text, fontSize: 28, ...H }}>Rutas</Text>
          <Pressable onPress={() => navigation.navigate('RutaCrear')} style={{ height: 40, paddingHorizontal: 16, borderRadius: 20, backgroundColor: t.accent, flexDirection: 'row', alignItems: 'center', gap: 6 }}><Text style={{ color: t.onAccent, fontSize: 18, lineHeight: 20 }}>+</Text><Text style={{ color: t.onAccent, fontFamily: ff('700') }}>Crear ruta</Text></Pressable>
        </View>
        <SegTabs options={[['Guardadas', 'Guardadas'], ['Creadas', 'Creadas']]} value={tab} onChange={setTab} />
        {list.length === 0 ? (
          <Card style={{ gap: 8, alignItems: 'center', paddingVertical: 24 }}>
            <Text style={{ color: t.text, fontSize: 17, ...H }}>{tab === 'Guardadas' ? 'Aún no has guardado rutas' : 'Aún no has creado rutas'}</Text>
            <Txt muted size={13} style={{ textAlign: 'center' }}>{tab === 'Guardadas' ? 'Al terminar una carrera con GPS, pulsa “Guardar como ruta” para repetirla cuando quieras.' : 'Dibuja una ruta en el mapa antes de salir y guárdala para tenerla a mano.'}</Txt>
            {tab === 'Creadas' ? <Btn label="Crear ruta" onPress={() => navigation.navigate('RutaCrear')} /> : <Btn label="Grabar una carrera" onPress={() => navigation.navigate('Grabar')} />}
          </Card>
        ) : null}
        {list.map((r) => (
          <Card key={r.id} onPress={() => { setRk(0); setSel(r); }} style={{ gap: 10, padding: 12 }}>
            {r.route ? <RealMap points={r.route} h={120} kind="run" avatarSize={30} radius={12} /> : null}
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
              <View style={{ flex: 1 }}><Txt bold size={16}>{r.n}</Txt><Txt muted size={13}>{r.d} · Toca para verla</Txt></View>
              <Pressable onPress={() => del(r.id)}><Txt muted size={12} style={{ textDecorationLine: 'underline' }}>Eliminar</Txt></Pressable>
            </View>
          </Card>
        ))}
      </Screen>
      <Sheet visible={!!sel} onClose={() => setSel(null)} title={sel?.n ?? ''}>
        {sel?.route && sel.route.length > 1 ? <RealMap points={sel.route} h={320} kind="run" avatarSize={44} radius={16} animate replayKey={rk} celebrate={rk > 0} /> : <Txt muted>Esta ruta no tiene recorrido guardado.</Txt>}
        <Txt muted size={13}>{sel?.d}{sel?.route ? ` · ${sel.route.length} puntos` : ''}</Txt>
        {sel?.route && sel.route.length > 1 ? <Btn label="Salir con esta ruta (con voz)" onPress={() => { const r = sel; setSel(null); navigation.navigate('Grabar', { guia: r.route, guiaN: r.n }); }} /> : null}
        {sel?.route && sel.route.length > 1 ? <Btn kind="ghost" label="Ver el recorrido otra vez" onPress={() => setRk((x) => x + 1)} /> : null}
        <Btn kind="ghost" label="Eliminar ruta" onPress={() => { del(sel.id); setSel(null); }} />
      </Sheet>
    </View>
  );
}
