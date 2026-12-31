import React, { useEffect, useRef, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import Svg, { Circle as SvgCircle, Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import * as Location from 'expo-location';
import * as Speech from 'expo-speech';
import { MapCard } from '../Avatar';
import { Pt, RealMap } from '../RealMap';
import { saveActivity } from '../stats';
import { buildGuide, newState, step, Guide, GState } from '../guide';
import { motoStats } from '../moto';
import { wxLabel, useWeather } from '../weather';
import { Pic, WxPic } from '../Pic';
import { takeRunPhoto } from '../photo';
import { openDefaultMusic } from '../music';
import { Icon } from '../icons';
import { mix, useApp } from '../theme';
import { Linking } from 'react-native';
import { Btn, Card, Chip, H, Screen, Sheet, Stat, Txt, ff } from '../ui';

const rad = (x: number) => (x * Math.PI) / 180;
function hav(a: { latitude: number; longitude: number }, b: { latitude: number; longitude: number }) {
  const R = 6371000, dLat = rad(b.latitude - a.latitude), dLon = rad(b.longitude - a.longitude);
  const q = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.latitude)) * Math.cos(rad(b.latitude)) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(q));
}
const p2 = (n: number) => String(n).padStart(2, '0');
const fmt = (t: number) => `${p2(Math.floor(t / 3600))}:${p2(Math.floor((t % 3600) / 60))}:${p2(t % 60)}`;
const pace = (sec: number, km: number) => (km < 0.02 ? '--' : `${Math.floor(sec / km / 60)}:${p2(Math.round((sec / km) % 60))} /km`);

export default function Grabar({ navigation, route: nav }: any) {
  const { t, s, set } = useApp();
  const [route, setRoute] = useState<Pt[]>([]); const [here, setHere] = useState<Pt | null>(null);
  const [kind, setKind] = useState<'run' | 'bike' | 'moto'>('run');
  useEffect(() => { const k = nav?.params?.kind; if (k === 'run' || k === 'bike' || k === 'moto') setKind(k); }, [nav?.params?.kind]);

  const guia: Pt[] | null = nav?.params?.guia || null; const guiaN: string = nav?.params?.guiaN || 'guardada';
  const guideRef = useRef<Guide | null>(null); const gst = useRef<GState>(newState());
  useEffect(() => { guideRef.current = guia ? buildGuide(guia) : null; gst.current = newState(); }, [nav?.params?.guia]);
  const [state, setState] = useState<'idle' | 'run' | 'pause'>('idle');
  const [shots, setShots] = useState<{ u: string; latitude: number; longitude: number }[]>([]); const [shotMsg, setShotMsg] = useState('');
  const [secs, setSecs] = useState(0); const [meters, setMeters] = useState(0); const [gps, setGps] = useState<'on' | 'demo' | 'off'>('off');
  const { wx, status: wxStatus, place: wxPlace } = useWeather(here, s.city); const wx0 = useRef<any>(null); useEffect(() => { if (wx && state !== 'idle' && !wx0.current) wx0.current = wx; }, [wx, state]);
  const [curSp, setCurSp] = useState(0); const [maxSp, setMaxSp] = useState(0); const [musicMsg, setMusicMsg] = useState('');
  const splits = useRef<number[]>([]); const [laps, setLaps] = useState(0); const [banner, setBanner] = useState(''); const [music, setMusic] = useState(false); const [track, setTrack] = useState(0); const [playing, setPlaying] = useState(false);
  const last = useRef<any>(null); const sub = useRef<Location.LocationSubscription | null>(null); const lastKm = useRef(0);
  const stateRef = useRef(state); stateRef.current = state;

  useEffect(() => { const id = setInterval(() => { if (stateRef.current === 'run') setSecs((x) => x + 1); }, 1000); return () => clearInterval(id); }, []);
  useEffect(() => () => { sub.current?.remove(); }, []);
  useEffect(() => { (async () => { try { const p = await Location.requestForegroundPermissionsAsync(); if (p.status !== 'granted') return; const l = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced }); setHere({ latitude: l.coords.latitude, longitude: l.coords.longitude }); } catch {} })(); }, []);

  // modo demo si no hay GPS: simula ~11 km/h
  useEffect(() => { if (state === 'run' && gps === 'demo') setMeters((m) => m + 3.1); }, [secs]);

  const km = meters / 1000;
  useEffect(() => {
    const whole = Math.floor(km);
    if (whole > lastKm.current) {
      lastKm.current = whole; splits.current.push(secs - splits.current.reduce((a, b) => a + b, 0));
      const txt = kind === 'run' ? `Llevas ${whole === 1 ? '1 kilómetro' : whole + ' kilómetros'} a ritmo de ${pace(secs, km).replace(' /km', '')} por kilómetro.` : `Llevas ${whole} kilómetros.`;
      const full = s.plus ? txt + ` Tiempo total, ${Math.floor(secs / 60)} minutos ${secs % 60} segundos.` : txt;
      setBanner(txt); setTimeout(() => setBanner(''), 5000);
      if (s.voice) Speech.speak(full, { language: 'es-ES', pitch: s.gender === 'f' ? 1.15 : 0.75 });
    }
  }, [Math.floor(km)]);

  const start = async () => {
    setState('run');
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') { setGps('demo'); return; }
      setGps('on');
      sub.current = await Location.watchPositionAsync({ accuracy: Location.Accuracy.BestForNavigation, distanceInterval: 5 }, (loc) => {
        if (stateRef.current !== 'run') { last.current = null; return; }
        const c = loc.coords; if (c.accuracy && c.accuracy > 30) return;
        const now = Date.now(); const prev = last.current; let sp = c.speed != null && c.speed >= 0 ? c.speed : -1;
        if (prev) { const d = hav(prev, c); if (d < 100) setMeters((m) => m + d); if (sp < 0) { const dt = (now - prev.t) / 1000; sp = dt > 0 ? d / dt : 0; } }
        if (sp < 0) sp = 0;
        last.current = { latitude: c.latitude, longitude: c.longitude, t: now };
        setCurSp(sp * 3.6); setMaxSp((m) => (sp * 3.6 > m && sp < 84 ? sp * 3.6 : m));
        if (guideRef.current) { const say = step(guideRef.current, gst.current, c, guiaN); if (say) { setBanner(say); setTimeout(() => setBanner(''), 6000); Speech.speak(say, { language: 'es-ES', pitch: s.gender === 'f' ? 1.15 : 0.75 }); } }
        const pt = { latitude: c.latitude, longitude: c.longitude, t: now, sp: Math.round(sp * 10) / 10 }; setHere(pt); setRoute((r) => [...r, pt]);
      });
    } catch { setGps('demo'); }
  };
  const foto = async () => {
    const at = here || route[route.length - 1]; if (!at) { setShotMsg('Espera a tener señal de GPS para guardar el sitio de la foto.'); return; }
    setShotMsg(''); const u = await takeRunPhoto(); if (u) setShots((x) => [...x, { u, latitude: at.latitude, longitude: at.longitude }]);
  };
  const finish = () => {
    sub.current?.remove(); sub.current = null;
    const now = new Date(); const when = `Hoy, ${p2(now.getHours())}:${p2(now.getMinutes())}`;
    const step = Math.max(1, Math.ceil(route.length / 600)); const rt = route.filter((_, i) => i % step === 0 || i === route.length - 1).map((q) => ({ latitude: +q.latitude.toFixed(6), longitude: +q.longitude.toFixed(6), t: q.t, sp: q.sp }));
    const a: any = { id: 'r' + Date.now(), when, title: kind === 'run' ? 'Carrera' : kind === 'bike' ? 'Salida en bici' : 'Salida en moto', wx: wx0.current || wx || undefined, ms: kind === 'moto' && rt.length > 1 ? motoStats(rt, secs) : undefined, km: Math.round(km * 100) / 100, pace: kind === 'run' ? pace(secs, km) : `${(secs > 0 ? km / (secs / 3600) : 0).toFixed(1).replace('.', ',')} km/h`, time: secs >= 3600 ? fmt(secs) : fmt(secs).slice(3), kind, kudos: 0, secs, ts: Date.now(), shots: shots.length ? shots : undefined, splits: splits.current.length ? [...splits.current] : undefined, route: rt.length > 1 ? rt : undefined, real: gps === 'on' };
    if (secs >= 5 && gps === 'on') saveActivity(s, set, { ...a, t: a.title, d: `${when} · ${String(a.km).replace('.', ',')} km · ${a.pace}` });
    splits.current = [];
    setShots([]);
    setRoute([]);
    setState('idle'); setSecs(0); setMeters(0); setGps('off'); lastKm.current = 0; last.current = null;
    wx0.current = null; setCurSp(0); setMaxSp(0);
    gst.current = newState(); navigation.setParams({ guia: undefined, guiaN: undefined });
    navigation.navigate(kind === 'moto' ? 'MotoDetalle' : 'Resumen', { a, fresh: secs >= 5 && gps === 'on' });
  };
  const TR = ['Cadencia · Luna Norte', 'Kilómetro Cero · Los Valientes', 'Pulso · Aurora Sur'];
  return (
    <View style={{ flex: 1 }}>
      <Screen>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <View style={{ flex: 1, flexDirection: 'row', backgroundColor: t.card, borderRadius: 26, padding: 4, borderWidth: 1, borderColor: t.border }}>
            {([['run', 'Correr', 'run'], ['bike', 'Bici', 'bike'], ['moto', 'Moto', 'routes']] as const).map(([k, l, ic]) => (
              <Pressable key={k} onPress={() => setKind(k)} style={{ flex: 1, height: 42, borderRadius: 22, backgroundColor: kind === k ? t.accent : 'transparent', alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 6 }}>
                <Icon name={ic} size={16} color={kind === k ? t.onAccent : t.muted} /><Text style={{ color: kind === k ? t.onAccent : t.muted, fontFamily: ff('700'), fontSize: 14 }}>{l}</Text>
              </Pressable>
            ))}
          </View>
          <View style={{ height: 34, paddingHorizontal: 12, borderRadius: 17, backgroundColor: gps === 'on' ? '#16A34A33' : t.card, borderWidth: 1, borderColor: gps === 'on' ? '#16A34A' : t.border, justifyContent: 'center' }}><Text style={{ color: gps === 'on' ? '#22C55E' : t.muted, fontFamily: ff('700'), fontSize: 12 }}>{gps === 'on' ? '● GPS' : gps === 'demo' ? '● Demo' : '○ GPS'}</Text></View>
        </View>
        <View style={{ borderRadius: 28, overflow: 'hidden' }}>
          {guia && (gps === 'demo' || !here) ? <RealMap points={guia} h={260} kind={kind} avatarSize={40} moving={state === 'run'} /> : gps === 'demo' || !here ? <MapCard h={260} kind={kind} avatarSize={56} /> : <RealMap points={route.length && here && route[route.length - 1] !== here ? [...route, here] : route} center={here} h={260} kind={kind} avatarSize={56} follow guide={guia || []} moving={state === 'run'} photoMarks={shots} />}
          {state !== 'idle' && gps === 'on' ? <Pressable onPress={foto} style={{ position: 'absolute', right: 12, bottom: 22, width: 52, height: 52, borderRadius: 26, backgroundColor: t.accent, alignItems: 'center', justifyContent: 'center' }}><Icon name="camera" size={24} color={t.onAccent} />{shots.length ? <View style={{ position: 'absolute', top: -4, right: -4, minWidth: 20, height: 20, borderRadius: 10, backgroundColor: t.bg, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4 }}><Text style={{ color: t.text, fontSize: 11, fontFamily: ff('700') }}>{shots.length}</Text></View> : null}</Pressable> : null}
          <Pressable onPress={() => setMusic(true)} style={{ position: 'absolute', left: 12, bottom: 12, width: 44, height: 44, borderRadius: 22, backgroundColor: playing ? t.accent : t.bg, alignItems: 'center', justifyContent: 'center' }}><Icon name="music" size={20} color={playing ? t.onAccent : t.text} /></Pressable>
          <Pressable onPress={() => navigation.navigate('SOS', { auto: !!s.sos?.phone })} style={{ position: 'absolute', left: 12, top: 12, height: 38, paddingHorizontal: 16, borderRadius: 19, backgroundColor: '#DC2626', alignItems: 'center', justifyContent: 'center' }}><Text style={{ color: '#fff', fontFamily: ff('700') }}>SOS</Text></Pressable>
        </View>
        {guia ? <Card style={{ paddingVertical: 10 }}><Txt bold>Siguiendo la ruta «{guiaN}»</Txt><Txt muted size={12}>Pulsa Empezar y te iré diciendo por dónde ir. La línea azul del mapa es la ruta.</Txt></Card> : null}
        {banner ? <Card style={{ backgroundColor: t.accent, borderColor: t.accent }}><Text style={{ color: t.onAccent, fontWeight: '600' }}>{banner}</Text></Card> : null}
        {wx ? <Card style={{ gap: 2, paddingVertical: 10, backgroundColor: t.accentSoft, borderColor: t.accentSoft }}><View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}><View style={{ flex: 1 }}><View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}><WxPic code={wx.code} size={34} /><View><Txt bold>{Math.round(wx.temp)}° · {wxLabel(wx.code)}</Txt>{wxPlace ? <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}><Pic name="pin" size={13} /><Txt color={t.accentText} size={12}>{wxPlace}</Txt></View> : null}</View></View></View><Txt muted size={13}>Humedad {Math.round(wx.hum)} %</Txt></View><Txt muted size={12}>Viento {Math.round(wx.wind)} km/h{wx.feels != null ? ` · Sensación ${Math.round(wx.feels)}°` : ''}</Txt></Card> : wxStatus === 'loading' ? <Txt muted size={12}>Cargando el tiempo de tu zona…</Txt> : wxStatus === 'error' ? <Txt muted size={12}>No se pudo cargar el tiempo (sin conexión).</Txt> : <Txt muted size={12}>Activa la ubicación del móvil, o escribe tu ciudad en tu perfil, para ver el tiempo aquí.</Txt>}
        <View style={{ borderRadius: 28, overflow: 'hidden', padding: 20, gap: 16 }}>
          <Svg width="100%" height="100%" preserveAspectRatio="none" style={{ position: 'absolute', left: 0, top: 0, right: 0, bottom: 0 }}>
            <Defs><LinearGradient id="gg" x1="0" y1="0" x2="1" y2="1"><Stop offset="0" stopColor={t.accent} /><Stop offset="1" stopColor={mix(t.accent, '#000000', 0.5)} /></LinearGradient></Defs>
            <Rect width="100%" height="100%" fill="url(#gg)" />
            <SvgCircle cx="90%" cy="0%" r="100" fill="#FFFFFF" fillOpacity={0.1} />
            <SvgCircle cx="75%" cy="115%" r="120" fill="#000000" fillOpacity={0.14} />
          </Svg>
          <View style={{ alignItems: 'center' }}>
            <Text style={{ color: t.onAccent, opacity: 0.85, fontSize: 12, fontFamily: ff('600'), letterSpacing: 1 }}>{state === 'pause' ? 'TIEMPO · EN PAUSA' : state === 'run' ? 'GRABANDO' : 'TIEMPO'}</Text>
            <Text style={{ color: t.onAccent, fontSize: 64, lineHeight: 72, ...H, fontVariant: ['tabular-nums'] }}>{fmt(secs)}</Text>
          </View>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            {([['Distancia', km.toFixed(2).replace('.', ',') + ' km'], [kind === 'run' ? 'Ritmo' : 'Velocidad', kind === 'run' ? pace(secs, km) : state === 'run' && gps === 'on' ? curSp.toFixed(0) + ' km/h' : secs < 10 ? '--' : (km / (secs / 3600)).toFixed(1).replace('.', ',') + ' km/h'], kind === 'moto' ? ['Máx.', maxSp.toFixed(0) + ' km/h'] : ['Vueltas', String(laps)]] as string[][]).map(([l, v]) => (
              <View key={l} style={{ flex: 1, backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 16, paddingVertical: 10, paddingHorizontal: 8, alignItems: 'center' }}>
                <Text style={{ color: t.onAccent, opacity: 0.85, fontSize: 11, fontFamily: ff('600') }}>{l}</Text>
                <Text style={{ color: t.onAccent, fontSize: 17, ...H }}>{v}</Text>
              </View>
            ))}
          </View>
        </View>
        {state === 'idle' ? <><Pressable onPress={start} style={{ height: 66, borderRadius: 33, backgroundColor: t.accent, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 10 }}><Icon name="run" size={24} color={t.onAccent} /><Text style={{ color: t.onAccent, fontSize: 20, ...H }}>Empezar</Text></Pressable><Btn kind="ghost" label="Series guiadas · 6 × 800 m" onPress={() => navigation.navigate('Series')} /></> : (
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <Btn kind="ghost" label={`Vuelta ${laps + 1}`} onPress={() => setLaps(laps + 1)} style={{ flex: 1 }} />
            <Btn label={state === 'run' ? 'Pausar' : 'Reanudar'} onPress={() => setState(state === 'run' ? 'pause' : 'run')} style={{ flex: 1 }} />
            <Btn kind="ghost" label="Terminar" onPress={finish} style={{ flex: 1 }} />
          </View>
        )}
        {shotMsg ? <Txt muted size={12}>{shotMsg}</Txt> : null}
        {gps === 'demo' ? <Txt muted size={12}>No se pudo usar tu ubicación (permiso denegado o GPS bloqueado en este navegador): se simula la distancia y esta prueba NO se guarda en tu historial. Abre la app instalada o la web en el navegador del móvil para usar el GPS real.</Txt> : null}
      </Screen>
      <Sheet visible={music} onClose={() => setMusic(false)} title="Música">
        <Txt muted size={13}>Abre la aplicación de música que tu móvil trae instalada. La grabación sigue funcionando mientras escuchas.</Txt>
        <Btn label="Abrir mi app de música" onPress={async () => { const ok = await openDefaultMusic(); setMusicMsg(ok ? '' : 'No he podido abrir una app de música automáticamente aquí. Usa uno de estos accesos.'); if (ok) setMusic(false); }} />
        {musicMsg ? <Txt muted size={12}>{musicMsg}</Txt> : null}
        {musicMsg ? [['Spotify', 'https://open.spotify.com'], ['YouTube Music', 'https://music.youtube.com']].map(([n, u]) => <Btn key={n} kind="ghost" label={`Abrir ${n}`} onPress={() => Linking.openURL(u)} />) : null}
      </Sheet>
    </View>
  );
}
