import React, { useEffect, useState } from 'react';
import { Modal, Pressable, Text, View } from 'react-native';
import { RealMap } from '../RealMap';
import { Icon } from '../icons';
import { useApp } from '../theme';
import { Image, ScrollView } from 'react-native';
import { pickPhoto } from '../photo';
import { Linking } from 'react-native';
import { Platform } from 'react-native';
import { changeShoe, deleteActivity } from '../stats';
import * as Speech from 'expo-speech';
import { newRecords } from '../logros';
import { Celebracion } from '../Celebracion';
import { RankBadge } from '../RankBadge';
import { RANGOS, kmOf, rankOf, Deporte } from '../rangos';
import { Style, renderCard, runText, shareBlob, shareText } from '../shareCard';
import { Bar, Btn, Card, Chip, Circle, H, Hdr, Input, Screen, Sheet, Txt, ff } from '../ui';

export default function Resumen({ navigation, route }: any) {
  const { t, s: st, set } = useApp();
  const a = route.params.a;
  const [title, setTitle] = useState(a.title); const [eff, setEff] = useState(a.eff || 'Normal');
  const [edit, setEdit] = useState(false); const [share, setShare] = useState(false); const [msg, setMsg] = useState(''); const [saved, setSaved] = useState(false); const [del, setDel] = useState(false); const [party, setParty] = useState(!!route.params.fresh); const [replay, setReplay] = useState(0);
  const [shots, setShots] = useState<any[]>(a.shots || []); const [view, setView] = useState<number | null>(null);
  const delShot = (i: number) => { const n = shots.filter((_, j) => j !== i); setShots(n); setView(null); set({ uploads: st.uploads.map((u: any) => (u.id === a.id ? { ...u, shots: n.length ? n : undefined } : u)) }); };
  const key = a.title + '|' + a.when; const photos: string[] = st.runPhotos[key] || [];
  const addPhoto = async () => { const u = await pickPhoto(); if (u) set({ runPhotos: { ...st.runPhotos, [key]: [...photos, u] } }); };
  const delPhoto = (i: number) => set({ runPhotos: { ...st.runPhotos, [key]: photos.filter((_, j) => j !== i) } });
  const km = String(a.km).replace('.', ',');
  const nuevos = React.useMemo(() => newRecords(st.uploads as any, { ...a, ts: a.ts || Number(String(a.id || '').slice(1)) || Date.now() } as any), []);
  useEffect(() => { if (!route.params.fresh && nuevos.length && st.voice) Speech.speak('Enhorabuena. ' + nuevos.join('. ').replace(/[🥉🥈🥇👟🔟🔥🌍🚀🏔️👑📅⚡]/gu, ''), { language: 'es-ES', pitch: st.gender === 'f' ? 1.15 : 0.75 }); }, []);
  const dep: Deporte = a.kind === 'bike' || a.kind === 'moto' ? a.kind : 'run';
  const inList = (st.uploads || []).some((u: any) => u.id === a.id);
  const kmTot = kmOf(st.uploads as any, dep) + (inList ? 0 : Number(a.km) || 0);
  const rk = rankOf(kmTot, dep); const subio = rankOf(kmTot - (Number(a.km) || 0), dep).i < rk.i;
  const act: any = (st.uploads || []).find((u: any) => u.id === a.id); const shoes: any[] = (st.shoes || []).filter((z: any) => !z.retired);
  const cur = shoes.find((z) => z.id === act?.shoe); const worn = cur && cur.km / cur.life >= 0.8;
  const run = { title, when: a.when, km: a.km, time: a.time, pace: a.pace, kind: a.kind, route: a.route };
  const [sty, setSty] = useState<Style>('mapa'); const [blob, setBlob] = useState<Blob | null>(null); const [prev, setPrev] = useState(''); const [gen, setGen] = useState(false);
  useEffect(() => {
    if (!share || Platform.OS !== 'web') return;
    let dead = false, url = ''; setGen(true); setPrev('');
    renderCard(run, t.accent, sty).then((b) => { if (dead) return; setBlob(b); if (b) { url = URL.createObjectURL(b); setPrev(url); } setGen(false); });
    return () => { dead = true; if (url) URL.revokeObjectURL(url); };
  }, [share, sty]);
  return (
    <View style={{ flex: 1 }}>
      <Modal visible={view !== null} transparent animationType="fade" onRequestClose={() => setView(null)}><Pressable onPress={() => setView(null)} style={{ flex: 1, backgroundColor: '#000D', alignItems: 'center', justifyContent: 'center', padding: 16, gap: 14 }}>{view !== null && shots[view] ? <><Image source={{ uri: shots[view].u }} style={{ width: '100%', maxWidth: 420, aspectRatio: 3 / 4, borderRadius: 20 }} resizeMode="cover" /><View style={{ flexDirection: 'row', gap: 10 }}><Btn kind="ghost" label="Quitar foto" onPress={() => delShot(view)} style={{ paddingHorizontal: 22 }} /><Btn label="Cerrar" onPress={() => setView(null)} style={{ paddingHorizontal: 22 }} /></View></> : null}</Pressable></Modal>
      <Screen>
        <Hdr nav={navigation} title="Resumen" center right={<Circle onPress={() => setShare(true)}><Icon name="chevron" size={18} color={t.text} /></Circle>} />
        <Txt muted size={13}>{a.when} · {title} · Esfuerzo: {eff}</Txt>
        {a.route ? <><RealMap points={a.route} h={230} kind={a.kind} avatarSize={50} photoMarks={shots} onPhoto={setView} animate replayKey={replay} celebrate={replay > 0 || !!route.params.fresh} /><Pressable onPress={() => setReplay(replay + 1)} style={{ alignSelf: 'flex-end' }}><Text style={{ color: t.accentText, fontSize: 13, fontFamily: ff('600') }}>↻ Repetir recorrido</Text></Pressable></> : null}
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
        {act && act.kind === 'run' && shoes.length ? (
          <Card style={{ gap: 8 }}>
            <Txt bold>Zapatillas de esta carrera</Txt>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>{shoes.map((z) => <Chip key={z.id} label={z.n} on={act.shoe === z.id} onPress={() => changeShoe(st, set, act.id, z.id)} />)}</View>
            {worn ? <Txt size={13} color={t.accentText} bold>Tus {cur.n} llevan {Math.round((cur.km / cur.life) * 100)} % de su vida útil: cámbialas pronto.</Txt> : null}
          </Card>
        ) : null}
        {nuevos.length ? <Card style={{ gap: 4, borderColor: t.accent }}><Txt bold>¡Nuevos logros en esta actividad!</Txt>{nuevos.map((x) => <Txt key={x} size={14}>• {x}</Txt>)}</Card> : null}
        <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 14, borderColor: subio ? t.accent : undefined }}>
          <RankBadge kind={dep} tier={rk.i} size={72} />
          <View style={{ flex: 1, gap: 2 }}>
            <Txt muted size={12}>{subio ? '¡Has subido de rango!' : 'Tu rango de ' + RANGOS[dep].n.toLowerCase()}</Txt>
            <Txt bold size={20}>{rk.name}</Txt>
            <Txt muted size={12}>{rk.next ? `${String(rk.next.left.toFixed(1)).replace('.', ',')} km para ${rk.next.name}` : 'Rango máximo'}</Txt>
            <Bar pct={rk.pct} />
          </View>
        </Card>
        {msg ? <Txt color="#22C55E">{msg}</Txt> : null}
        {a.route && a.route.length > 1 ? <Btn kind="ghost" label={(st.routes || []).some((r: any) => r.id === a.id) ? 'Ruta guardada ✓' : 'Guardar como ruta'} onPress={() => { if (!(st.routes || []).some((r: any) => r.id === a.id)) { set({ routes: [{ id: a.id || 'r' + Date.now(), n: title, km: a.km, route: a.route, d: `${km} km`, mine: false }, ...(st.routes || [])] }); setMsg('Ruta guardada en Rutas'); } }} /> : null}
        <Btn label="Compartir" onPress={() => setShare(true)} />
        <View style={{ flexDirection: 'row', gap: 10 }}><Btn kind="ghost" label="Editar" onPress={() => setEdit(true)} style={{ flex: 1 }} /><Btn label={saved ? 'Guardada ✓' : 'Guardar carrera'} onPress={() => { setSaved(true); setMsg('Carrera guardada en tu historial'); }} style={{ flex: 2 }} /></View>
        {inList ? <Btn kind="ghost" label="Eliminar actividad" onPress={() => setDel(true)} /> : null}
      </Screen>
      <Celebracion visible={party} onClose={() => setParty(false)} kind={dep} km={a.km} />
      <Sheet visible={del} onClose={() => setDel(false)} title="¿Eliminar esta actividad?">
        <Txt muted>Se borrará del historial y de tus estadísticas, rangos y retos. No se puede deshacer.</Txt>
        <Btn label="Sí, eliminar" onPress={() => { setDel(false); deleteActivity(st, set, a); navigation.goBack(); }} />
        <Btn kind="ghost" label="Cancelar" onPress={() => setDel(false)} />
      </Sheet>
      <Sheet visible={edit} onClose={() => setEdit(false)} title="Editar actividad">
        <Input label="Título" value={title} onChangeText={setTitle} />
        <View style={{ flexDirection: 'row', gap: 8 }}>{['Fácil', 'Normal', 'Duro'].map((e) => <Chip key={e} label={e} on={eff === e} onPress={() => setEff(e)} />)}</View>
        <Btn label="Guardar" onPress={() => setEdit(false)} />
      </Sheet>
      <Sheet visible={share} onClose={() => setShare(false)} title="Compartir actividad">
        {Platform.OS === 'web' ? (
          <>
            <View style={{ flexDirection: 'row', gap: 8, justifyContent: 'center' }}>{([['mapa', 'Mapa'], ['historia', 'Historia'], ['datos', 'Solo datos']] as [Style, string][]).map(([k, l]) => <Chip key={k} label={l} on={sty === k} onPress={() => setSty(k)} />)}</View>
            <View style={{ alignItems: 'center', justifyContent: 'center', height: 330, borderRadius: 16, backgroundColor: sty === 'datos' ? '#5B5B5B' : t.card, overflow: 'hidden' }}>
              {prev && !gen ? <Image source={{ uri: prev }} style={{ width: sty === 'historia' ? 186 : 264, height: 330 }} resizeMode="contain" /> : <Txt muted>Preparando imagen…</Txt>}
            </View>
            {sty === 'datos' ? <Txt muted size={12}>Fondo transparente: pégala encima de una foto tuya en Instagram o en WhatsApp.</Txt> : null}
            <Btn label={Platform.OS === 'web' ? 'Compartir imagen' : 'Compartir'} disabled={!blob || gen} onPress={async () => { if (!blob) return; try { const m = await shareBlob(run, blob); setShare(false); if (m) setMsg(m); } catch { setMsg('No se pudo compartir.'); } }} />
          </>
        ) : null}
        <Btn kind="ghost" label="Enviar por WhatsApp" onPress={() => { setShare(false); Linking.openURL('https://wa.me/?text=' + encodeURIComponent(runText(run))); }} />
        <Btn kind="ghost" label="Copiar o compartir texto" onPress={async () => { setShare(false); try { const m = await shareText(run); if (m) setMsg(m); } catch {} }} />
      </Sheet>
    </View>
  );
}
