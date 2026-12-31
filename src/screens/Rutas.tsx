import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { RealMap } from '../RealMap';
import { useApp } from '../theme';
import { Btn, Card, H, PageHero, Screen, SegTabs, Sheet, Txt, ff } from '../ui';
import { Pic } from '../Pic';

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
        <Text style={{ color: t.text, fontSize: 28, ...H }}>Rutas</Text>
        <PageHero label="Tus rutas" big={String(all.length)} unit={all.length === 1 ? 'ruta' : 'rutas'} sub={all.length ? 'Toca una para verla o salir con voz' : 'Dibuja una o guarda tus carreras'} pic="route" stats={[['Guardadas', String(all.filter((r) => !r.mine).length)], ['Creadas', String(all.filter((r) => r.mine).length)]]} action={{ label: 'Crear una ruta', onPress: () => navigation.navigate('RutaCrear') }} />
        <SegTabs options={[['Guardadas', 'Guardadas'], ['Creadas', 'Creadas']]} value={tab} onChange={setTab} />
        {list.length === 0 ? (
          <Card style={{ gap: 8, alignItems: 'center', paddingVertical: 24 }}>
            <View style={{ width: 72, height: 72, borderRadius: 36, backgroundColor: t.accentSoft, alignItems: 'center', justifyContent: 'center' }}><Pic name="route" size={44} /></View>
            <Text style={{ color: t.text, fontSize: 17, ...H }}>{tab === 'Guardadas' ? 'Aún no has guardado rutas' : 'Aún no has creado rutas'}</Text>
            <Txt muted size={13} style={{ textAlign: 'center' }}>{tab === 'Guardadas' ? 'Al terminar una carrera con GPS, pulsa “Guardar como ruta” para repetirla cuando quieras.' : 'Dibuja una ruta en el mapa antes de salir y guárdala para tenerla a mano.'}</Txt>
            {tab === 'Creadas' ? <Btn label="Crear ruta" onPress={() => navigation.navigate('RutaCrear')} /> : <Btn label="Grabar una carrera" onPress={() => navigation.navigate('Grabar')} />}
          </Card>
        ) : null}
        {list.map((r) => (
          <Card key={r.id} onPress={() => { setRk(0); setSel(r); }} style={{ gap: 12, padding: 12, borderRadius: 24 }}>
            <View>
              {r.route ? <RealMap points={r.route} h={150} kind="run" avatarSize={30} radius={16} /> : <View style={{ height: 150, borderRadius: 16, backgroundColor: t.accentSoft, alignItems: 'center', justifyContent: 'center' }}><Pic name="route" size={56} /></View>}
              {r.d ? <View style={{ position: 'absolute', top: 10, left: 10, backgroundColor: t.accent, borderRadius: 14, paddingHorizontal: 12, height: 28, justifyContent: 'center' }}><Text style={{ color: t.onAccent, fontSize: 13, fontFamily: ff('700') }}>{r.d}</Text></View> : null}
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <View style={{ flex: 1 }}><Txt bold size={16}>{r.n || 'Ruta sin nombre'}</Txt><Txt muted size={12}>{r.mine ? 'Creada por ti' : 'Guardada de una carrera'}</Txt></View>
              <Pressable onPress={() => { setRk(0); setSel(r); }} style={{ height: 38, paddingHorizontal: 16, borderRadius: 19, backgroundColor: t.accentSoft, justifyContent: 'center' }}><Text style={{ color: t.accentText, fontSize: 13, fontFamily: ff('700') }}>Abrir</Text></Pressable>
              <Pressable onPress={() => del(r.id)} hitSlop={8} style={{ width: 38, height: 38, borderRadius: 19, borderWidth: 1, borderColor: t.border, alignItems: 'center', justifyContent: 'center' }}><Text style={{ color: t.muted, fontSize: 18, lineHeight: 20 }}>×</Text></Pressable>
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
