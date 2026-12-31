import React, { useEffect, useState } from 'react';
import { Image, Platform, Pressable, Text, View } from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import { Icon } from '../icons';
import { pickPhoto } from '../photo';
import { useApp } from '../theme';
import { saveActivity } from '../stats';
import { Btn, Chip, Hdr, Input, Label, Screen, Txt, ff, PageHero } from '../ui';

const p2 = (n: number) => String(n).padStart(2, '0');
const TIPOS: [string, 'run' | 'bike'][] = [['Carrera', 'run'], ['Bici', 'bike'], ['Caminata', 'run']];
const EFF = ['Fácil', 'Normal', 'Duro'];

// Lee un GPX: distancia (haversine) y duración a partir de los puntos con hora.
function parseGpx(xml: string) {
  const pts = [...xml.matchAll(/<trkpt[^>]*lat="([-\d.]+)"[^>]*lon="([-\d.]+)"[^>]*>([\s\S]*?)<\/trkpt>/g)].map((m) => ({ la: +m[1], lo: +m[2], t: (m[3].match(/<time>([^<]+)<\/time>/) || [])[1] }));
  if (pts.length < 2) return null;
  let m = 0; const R = 6371000; const rad = (x: number) => (x * Math.PI) / 180;
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1], b = pts[i]; const dl = rad(b.la - a.la), dn = rad(b.lo - a.lo);
    const h = Math.sin(dl / 2) ** 2 + Math.cos(rad(a.la)) * Math.cos(rad(b.la)) * Math.sin(dn / 2) ** 2;
    m += 2 * R * Math.asin(Math.sqrt(h));
  }
  const t0 = pts[0].t ? Date.parse(pts[0].t) : NaN, t1 = pts[pts.length - 1].t ? Date.parse(pts[pts.length - 1].t as string) : NaN;
  const name = (xml.match(/<name>([^<]+)<\/name>/) || [])[1];
  return { km: m / 1000, secs: isNaN(t0) || isNaN(t1) ? 0 : Math.round((t1 - t0) / 1000), name, date: pts[0].t ? new Date(pts[0].t) : null };
}

export default function Subir({ navigation, route }: any) {
  const { t, s, set } = useApp();
  const [tipo, setTipo] = useState(0); const [title, setTitle] = useState('');
  const [km, setKm] = useState(''); const [h, setH] = useState(''); const [m, setM] = useState(''); const [sec, setSec] = useState('');
  const [fecha, setFecha] = useState(''); const [eff, setEff] = useState('Normal'); const [photo, setPhoto] = useState<string | null>(null);
  const [msg, setMsg] = useState(''); const [err, setErr] = useState('');
  const [trazado, setTrazado] = useState<any[] | null>(null);
  useEffect(() => {
    const p = route?.params;
    if (p?.trazado && p.trazado.length > 1) { setTrazado(p.trazado); setKm(String(p.km).replace('.', ',')); setErr(''); setMsg(`Recorrido trazado: ${String(p.km).replace('.', ',')} km. Añade el tiempo y guarda.`); }
  }, [route?.params?.n]);

  const importFile = async () => {
    setErr(''); setMsg('');
    try {
      const r = await DocumentPicker.getDocumentAsync({ type: '*/*', copyToCacheDirectory: true });
      if (r.canceled) return;
      const f = r.assets[0];
      if (!/\.gpx$/i.test(f.name)) { setErr('Por ahora solo se pueden importar archivos .gpx (Garmin, Strava, Apple Watch…).'); return; }
      const txt = Platform.OS === 'web' ? await (await fetch(f.uri)).text() : await (await fetch(f.uri)).text();
      const g = parseGpx(txt);
      if (!g) { setErr('No encuentro puntos de ruta en ese archivo.'); return; }
      setKm(g.km.toFixed(2).replace('.', ',')); setH(String(Math.floor(g.secs / 3600) || '')); setM(String(Math.floor((g.secs % 3600) / 60))); setSec(String(g.secs % 60));
      if (g.name && !title) setTitle(g.name);
      if (g.date) setFecha(`${p2(g.date.getDate())}/${p2(g.date.getMonth() + 1)}/${g.date.getFullYear()}`);
      setMsg(`Archivo leído: ${g.km.toFixed(2).replace('.', ',')} km. Revisa los datos y guarda.`);
    } catch { setErr('No he podido leer el archivo.'); }
  };

  const save = () => {
    const dist = parseFloat(km.replace(',', '.')); const secs = (+h || 0) * 3600 + (+m || 0) * 60 + (+sec || 0);
    if (!(dist > 0)) { setErr('Escribe la distancia en km.'); return; }
    if (!(secs > 0)) { setErr('Escribe la duración.'); return; }
    const pace = secs / dist; const pm = Math.floor(pace / 60), ps = Math.round(pace % 60);
    const time = (+h ? `${h}:${p2(+m || 0)}:${p2(+sec || 0)}` : `${p2(+m || 0)}:${p2(+sec || 0)}`);
    const nombre = title.trim() || `${TIPOS[tipo][0]} ${fecha || 'subida'}`;
    const id = 'u' + Date.now(); const when = fecha || 'Hoy';
    const mm = fecha.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/); const ts = mm ? new Date(+mm[3], +mm[2] - 1, +mm[1], 12).getTime() : Date.now();
    const act = { id, secs, ts, t: nombre, km: Math.round(dist * 100) / 100, pace: `${pm}:${p2(ps)} /km`, time, when, kind: TIPOS[tipo][1], uploaded: true, eff, route: trazado || undefined, d: `${when} · ${String(Math.round(dist * 100) / 100).replace('.', ',')} km · ${pm}:${p2(ps)} /km` };
    saveActivity(s, set, act as any); if (photo) set({ runPhotos: { ...s.runPhotos, [nombre + '|' + when]: [photo] } });
    navigation.replace('Resumen', { a: { title: nombre, km: act.km, pace: act.pace, time, when, kind: act.kind, uploaded: true, eff, route: trazado || undefined, id } });
  };

  return (
    <Screen>
      <Hdr nav={navigation} title="Subir actividad" center />
      <PageHero label="Sube una actividad" sub="Importa un archivo GPX de tu reloj o escribe los datos a mano." pic="upload" />
      <Txt muted size={13}>Añade un entrenamiento que hiciste con otro reloj o sin la app: importa un archivo GPX o escribe los datos a mano.</Txt>
      <Pressable onPress={importFile} style={{ borderRadius: 16, borderWidth: 1, borderStyle: 'dashed', borderColor: t.accent, backgroundColor: t.accentSoft, padding: 16, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <Icon name="routes" size={22} color={t.accentText} />
        <View style={{ flex: 1 }}><Text style={{ color: t.accentText, fontFamily: ff('700'), fontSize: 15 }}>Importar archivo GPX</Text><Txt muted size={12}>Rellena distancia, tiempo y fecha por ti</Txt></View>
      </Pressable>
      <Pressable onPress={() => navigation.navigate('RutaCrear', { modo: 'actividad' })} style={{ borderRadius: 16, borderWidth: 1, borderColor: t.border, backgroundColor: t.card, padding: 16, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <Icon name="flag" size={22} color={t.text} />
        <View style={{ flex: 1 }}><Text style={{ color: t.text, fontFamily: ff('700'), fontSize: 15 }}>{trazado ? 'Cambiar el recorrido dibujado' : 'Dibujar el recorrido en el mapa'}</Text><Txt muted size={12}>Marca tu ruta en el mapa y calculo los km</Txt></View>
      </Pressable>
      {msg ? <Txt color="#22C55E" size={13}>{msg}</Txt> : null}
      <Label>Tipo</Label>
      <View style={{ flexDirection: 'row', gap: 8 }}>{TIPOS.map(([n], i) => <Chip key={n} label={n} on={tipo === i} onPress={() => setTipo(i)} />)}</View>
      <Input label="Título" value={title} onChangeText={setTitle} placeholder="Ej. Tirada larga del domingo" />
      <Input label="Distancia (km)" value={km} onChangeText={setKm} keyboardType="decimal-pad" placeholder="10,5" />
      <Label>Duración</Label>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        {[['h', h, setH], ['min', m, setM], ['s', sec, setSec]].map(([l, v, f]: any) => <View key={l} style={{ flex: 1 }}><Input label={l} value={v} onChangeText={f} keyboardType="number-pad" placeholder="0" /></View>)}
      </View>
      <Input label="Fecha (dd/mm/aaaa)" value={fecha} onChangeText={setFecha} placeholder="Hoy" />
      <Label>Esfuerzo</Label>
      <View style={{ flexDirection: 'row', gap: 8 }}>{EFF.map((e) => <Chip key={e} label={e} on={eff === e} onPress={() => setEff(e)} />)}</View>
      <Label>Foto</Label>
      {photo ? <Pressable onPress={() => setPhoto(null)}><Image source={{ uri: photo }} style={{ width: 120, height: 120, borderRadius: 14 }} /></Pressable> : <Btn kind="ghost" label="+ Añadir foto" onPress={async () => { const u = await pickPhoto(); if (u) setPhoto(u); }} style={{ height: 44 }} />}
      {err ? <Txt color={t.accent} size={13}>{err}</Txt> : null}
      <Btn label="Subir actividad" onPress={save} />
    </Screen>
  );
}
