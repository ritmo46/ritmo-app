import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { RealMap } from '../RealMap';
import { Icon } from '../icons';
import { useApp } from '../theme';
import { Image, ScrollView } from 'react-native';
import { pickPhoto } from '../photo';
import { Linking } from 'react-native';
import { runText, shareImage, shareText } from '../shareCard';
import { Bar, Btn, Chip, Circle, H, Hdr, Input, Screen, Sheet, Txt, ff } from '../ui';

export default function Resumen({ navigation, route }: any) {
  const { t, s: st, set } = useApp();
  const a = route.params.a;
  const [title, setTitle] = useState(a.title); const [eff, setEff] = useState(a.eff || 'Normal');
  const [edit, setEdit] = useState(false); const [share, setShare] = useState(false); const [msg, setMsg] = useState(''); const [saved, setSaved] = useState(false); const [replay, setReplay] = useState(0);
  const key = a.title + '|' + a.when; const photos: string[] = st.runPhotos[key] || [];
  const addPhoto = async () => { const u = await pickPhoto(); if (u) set({ runPhotos: { ...st.runPhotos, [key]: [...photos, u] } }); };
  const delPhoto = (i: number) => set({ runPhotos: { ...st.runPhotos, [key]: photos.filter((_, j) => j !== i) } });
  const km = String(a.km).replace('.', ',');
  return (
    <View style={{ flex: 1 }}>
      <Screen>
        <Hdr nav={navigation} title="Resumen" center right={<Circle onPress={() => setShare(true)}><Icon name="chevron" size={18} color={t.text} /></Circle>} />
        <Txt muted size={13}>{a.when} · {title} · Esfuerzo: {eff}</Txt>
        {a.route ? <><RealMap points={a.route} h={230} kind={a.kind} avatarSize={50} animate replayKey={replay} /><Pressable onPress={() => setReplay(replay + 1)} style={{ alignSelf: 'flex-end' }}><Text style={{ color: t.accentText, fontSize: 13, fontFamily: ff('600') }}>↻ Repetir recorrido</Text></Pressable></> : null}
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}><Text style={{ color: t.text, fontSize: 18, ...H }}>Fotos</Text><Pressable onPress={addPhoto}><Text style={{ color: t.accentText, fontSize: 13, fontFamily: ff('600') }}>+ Añadir foto</Text></Pressable></View>
        {photos.length ? <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10 }}>{photos.map((u, i) => <Pressable key={u + i} onLongPress={() => delPhoto(i)} onPress={() => delPhoto(i)}><Image source={{ uri: u }} style={{ width: 120, height: 120, borderRadius: 14 }} /><View style={{ position: 'absolute', top: 6, right: 6, backgroundColor: '#000A', borderRadius: 10, width: 20, height: 20, alignItems: 'center', justifyContent: 'center' }}><Text style={{ color: '#fff', fontSize: 12 }}>✕</Text></View></Pressable>)}</ScrollView> : <Pressable onPress={addPhoto} style={{ height: 80, borderRadius: 14, borderWidth: 1, borderStyle: 'dashed', borderColor: t.border, alignItems: 'center', justifyContent: 'center' }}><Txt muted size={13}>Toca para subir una foto de tu carrera</Txt></Pressable>}
        <View style={{ flexDirection: 'row' }}>
          <View style={{ flex: 1 }}><Txt muted size={12}>Distancia</Txt><Text style={{ color: t.text, fontSize: 32, ...H }}>{km}<Text style={{ fontSize: 14 }}> km</Text></Text></View>
          <View style={{ flex: 1 }}><Txt muted size={12}>Tiempo</Txt><Text style={{ color: t.text, fontSize: 32, ...H }}>{a.time}</Text></View>
          <View style={{ flex: 1 }}><Txt muted size={12}>Ritmo</Txt><Text style={{ color: t.text, fontSize: 32, ...H }}>{String(a.pace).replace(' /km', '')}</Text></View>
        </View>
        <View style={{ height: 1, backgroundColor: t.border }} />
        <View style={{ flexDirection: 'row' }}>{[['Desnivel', '—', ''], ['FC media', '—', ''], ['Cadencia', '—', '']].map(([l, v, u]) => <View key={l} style={{ flex: 1 }}><Txt muted size={12}>{l}</Txt><Text style={{ color: t.text, fontSize: 18, ...H }}>{v} <Text style={{ fontSize: 11, color: t.muted }}>{u}</Text></Text></View>)}</View>
        <View style={{ height: 1, backgroundColor: t.border }} />
        {a.splits && a.splits.length > 0 ? <>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}><Text style={{ color: t.text, fontSize: 18, ...H }}>Parciales</Text><Txt muted size={11}>min/km · más rápido en rojo</Txt></View>
        {a.splits.map((sc: number, i: number) => { const best = Math.min(...a.splits); const mx = Math.max(...a.splits); const f = (v: number) => `${Math.floor(v / 60)}:${String(Math.round(v % 60)).padStart(2, '0')}`; return <View key={i} style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}><Txt muted size={12} style={{ width: 28 }}>{i + 1}</Txt><View style={{ flex: 1 }}><Bar pct={(best / sc) * 100 * (best / mx < 0.5 ? 1 : 1)} h={9} color={sc === best ? t.accent : t.dark ? '#F5F5F5' : '#0A0A0A'} /></View><Txt bold size={13} color={sc === best ? t.accent : undefined}>{f(sc)}</Txt></View>; })}
        </> : null}
        {msg ? <Txt color="#22C55E">{msg}</Txt> : null}
        {a.route && a.route.length > 1 ? <Btn kind="ghost" label={(st.routes || []).some((r: any) => r.id === a.id) ? 'Ruta guardada ✓' : 'Guardar como ruta'} onPress={() => { if (!(st.routes || []).some((r: any) => r.id === a.id)) { set({ routes: [{ id: a.id || 'r' + Date.now(), n: title, km: a.km, route: a.route, d: `${km} km`, mine: false }, ...(st.routes || [])] }); setMsg('Ruta guardada en Rutas'); } }} /> : null}
        <View style={{ flexDirection: 'row', gap: 10 }}><Btn kind="ghost" label="Editar" onPress={() => setEdit(true)} style={{ flex: 1 }} /><Btn label={saved ? 'Guardada ✓' : 'Guardar carrera'} onPress={() => { setSaved(true); setMsg('Carrera guardada en tu historial'); }} style={{ flex: 2 }} /></View>
      </Screen>
      <Sheet visible={edit} onClose={() => setEdit(false)} title="Editar actividad">
        <Input label="Título" value={title} onChangeText={setTitle} />
        <View style={{ flexDirection: 'row', gap: 8 }}>{['Fácil', 'Normal', 'Duro'].map((e) => <Chip key={e} label={e} on={eff === e} onPress={() => setEff(e)} />)}</View>
        <Btn label="Guardar" onPress={() => setEdit(false)} />
      </Sheet>
      <Sheet visible={share} onClose={() => setShare(false)} title="Compartir">
        <Btn label="Imagen de la carrera" onPress={async () => { setShare(false); try { const m = await shareImage({ title, when: a.when, km: a.km, time: a.time, pace: a.pace, kind: a.kind, route: a.route }, t.accent); if (m) setMsg(m); } catch { setMsg('No se pudo compartir.'); } }} />
        <Btn kind="ghost" label="Enviar por WhatsApp" onPress={() => { setShare(false); Linking.openURL('https://wa.me/?text=' + encodeURIComponent(runText({ title, km: a.km, time: a.time, pace: a.pace }))); }} />
        <Btn kind="ghost" label="Copiar o compartir texto" onPress={async () => { setShare(false); try { const m = await shareText({ title, km: a.km, time: a.time, pace: a.pace }); if (m) setMsg(m); } catch {} }} />
      </Sheet>
    </View>
  );
}
