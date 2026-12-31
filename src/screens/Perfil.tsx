import React, { useCallback, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { counts } from '../social';
import { Pressable, Text, View } from 'react-native';
import { AvatarFace, Bike, Moto, Runner } from '../Avatar';
import { Image } from 'react-native';
import Svg, { Circle as SvgCircle, Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { Icon } from '../icons';
import { mix, useApp } from '../theme';
import { badges } from '../logros';
import { RANGOS, kmOf, rankOf } from '../rangos';
import { RankBadge } from '../RankBadge';
import { Pic } from '../Pic';
import { Btn, Card, Circle, H, PlusChip, Row, Screen, Sheet, Switch, Txt, ff, Section } from '../ui';

export default function Perfil({ navigation }: any) {
  const { t, s, set } = useApp();
  const [explore, setExplore] = useState(false); const [priv, setPriv] = useState(false); const [club, setClub] = useState<string | null>(null);
  const mine: any[] = (s.clubs || []).map((x: string) => { const [id, ...r] = x.split('|'); const n = r.join('|') || 'Club'; return { id, n, ini: n.slice(0, 2).toUpperCase(), info: 'Ver clasificación' }; });
  const [cnt, setCnt] = useState<{ followers: number; following: number } | null>(null);
  useFocusEffect(useCallback(() => { counts().then(setCnt).catch(() => setCnt(null)); }, []));
  const pv = s.priv; const dep = (s.avatarKind || 'run') as 'run' | 'bike' | 'moto'; const rk = rankOf(kmOf(s.uploads, dep), dep);
  return (
    <View style={{ flex: 1 }}>
      <Screen>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <Circle onPress={() => navigation.navigate('Ajustes')}><Icon name="gear" size={20} color={t.text} /></Circle>
          <Circle onPress={() => navigation.navigate('Retos')}><Icon name="flag" size={20} color={t.text} /></Circle>
          <Circle onPress={() => navigation.navigate('Tiempo')}><Icon name="sun" size={20} color={t.text} /></Circle>
          <Text style={{ color: t.text, fontSize: 28, ...H }}>Perfil</Text>
        </View>
        <View style={{ borderRadius: 28, overflow: 'hidden', padding: 20, gap: 16 }}>
          <Svg width="100%" height="100%" preserveAspectRatio="none" style={{ position: 'absolute', left: 0, top: 0, right: 0, bottom: 0 }}>
            <Defs><LinearGradient id="pf" x1="0" y1="0" x2="1" y2="1"><Stop offset="0" stopColor={t.accent} /><Stop offset="1" stopColor={mix(t.accent, '#000000', 0.5)} /></LinearGradient></Defs>
            <Rect width="100%" height="100%" fill="url(#pf)" />
            <SvgCircle cx="92%" cy="4%" r="100" fill="#FFFFFF" fillOpacity={0.1} />
            <SvgCircle cx="70%" cy="115%" r="120" fill="#000000" fillOpacity={0.14} />
          </Svg>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
            <View style={{ width: 80, height: 80, borderRadius: 40, borderWidth: 4, borderColor: '#FFFFFF', backgroundColor: t.accentSoft, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>{s.photo ? <Image source={{ uri: s.photo }} style={{ width: 80, height: 80 }} /> : (s.avatarKind === 'moto' ? <Moto size={60} /> : s.avatarKind === 'bike' ? <Bike size={60} /> : <Runner size={66} />)}</View>
            <View style={{ flex: 1, gap: 2 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}><Text style={{ color: t.onAccent, fontSize: 24, ...H }}>{s.fullName || s.name}</Text>{s.plus ? <PlusChip /> : null}</View>
              <Text style={{ color: t.onAccent, opacity: 0.85, fontSize: 13 }}>@{(s.fullName || s.name).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '')}{s.city ? ' · ' + s.city : ''}</Text>
            </View>
          </View>
          <Pressable onPress={() => navigation.navigate('Rangos')} style={{ alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 20, paddingVertical: 5, paddingLeft: 6, paddingRight: 14 }}><RankBadge kind={dep} tier={rk.i} size={26} /><Text style={{ color: t.onAccent, fontSize: 13, fontFamily: ff('700') }}>{rk.name}</Text></Pressable>
        <View style={{ flexDirection: 'row', gap: 8 }}>{[[String(s.uploads.filter((r: any) => r.kind !== 'moto').length), 'carreras'], [s.uploads.filter((r: any) => r.kind !== 'moto').reduce((a: number, r: any) => a + (r.km || 0), 0).toFixed(1).replace('.', ','), 'km totales'], [cnt ? String(cnt.followers) : '–', 'seguidores'], [cnt ? String(cnt.following) : '–', 'siguiendo']].map(([v, l]) => <Pressable key={l} onPress={() => (l === 'seguidores' || l === 'siguiendo') && navigation.navigate('Personas', { tab: l })} style={{ flex: 1, alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 14, paddingVertical: 10 }}><Text style={{ color: t.onAccent, fontSize: 18, ...H }}>{v}</Text><Text style={{ color: t.onAccent, opacity: 0.85, fontSize: 11 }}>{l}</Text></Pressable>)}</View>
          <Pressable onPress={() => navigation.navigate('Avatar')} style={{ height: 44, borderRadius: 22, backgroundColor: t.onAccent, alignItems: 'center', justifyContent: 'center' }}><Text style={{ color: t.accent, fontFamily: ff('700'), fontSize: 15 }}>Editar avatar y perfil</Text></Pressable>
        </View>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}><Section>Mis clubes</Section><Pressable onPress={() => navigation.navigate('Clubes')}><Text style={{ color: t.accentText, fontSize: 13, fontFamily: ff('600') }}>Explorar clubes</Text></Pressable></View>
        {mine.length === 0 ? <Card style={{ alignItems: 'center', gap: 8, paddingVertical: 20 }}><Pic name="people" size={56} /><Txt muted style={{ textAlign: 'center' }}>No estás en ningún club. Únete a uno y compite con tus amigos.</Txt><Btn label="Explorar clubes" onPress={() => navigation.navigate('Clubes')} /></Card> : null}
        {mine.map((c) => <Pressable key={c.n} onPress={() => navigation.navigate('Clubes', { open: c.id })} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, borderRadius: 20, backgroundColor: t.accentSoft, borderWidth: 1, borderColor: t.accent }}><View style={{ width: 48, height: 48, borderRadius: 16, backgroundColor: t.accent, alignItems: 'center', justifyContent: 'center' }}><Text style={{ color: t.onAccent, fontSize: 17, fontFamily: ff('700') }}>{c.ini}</Text></View><View style={{ flex: 1 }}><Txt bold>{c.n}</Txt><Txt muted size={12}>{c.info}</Txt></View><Icon name="chevron" size={18} color={t.accentText} /></Pressable>)}
        <Card style={{ paddingVertical: 2 }}>
          <Row pic="medal" title="Mis rangos" right={<><RankBadge kind={dep} tier={rk.i} size={22} /><Txt color={t.accentText} size={13}>{rk.name}</Txt><Icon name="chevron" size={18} color={t.muted} /></>} onPress={() => navigation.navigate('Rangos')} />
          <Row pic="people" title="Buscar personas" right={<Icon name="chevron" size={18} color={t.muted} />} onPress={() => navigation.navigate('Personas')} />
          <Row pic="people" title="Actividad de amigos" right={<Icon name="chevron" size={18} color={t.muted} />} onPress={() => navigation.navigate('Feed')} />
          <Row pic="year" title="Tu año en Ritmo" right={<><Txt color={t.accentText} size={13}>{new Date().getFullYear()}</Txt><Icon name="chevron" size={18} color={t.muted} /></>} onPress={() => navigation.navigate('Anio')} />
          <Row pic="trophy" title="Récords y logros" right={<><Txt color={t.accentText} size={13}>{badges(s.uploads).filter((b) => b.done).length}/{badges(s.uploads).length}</Txt><Icon name="chevron" size={18} color={t.muted} /></>} onPress={() => navigation.navigate('Logros')} />
          <Row pic="upload" title="Subir actividad" right={<><Txt color={t.accentText} size={13}>{s.uploads.length ? s.uploads.length + ' subidas' : 'GPX o manual'}</Txt><Icon name="chevron" size={18} color={t.muted} /></>} onPress={() => navigation.navigate('Subir')} />
          <Row pic="bike" title="Bicicleta" right={<><Txt color={t.accentText} size={13}>{s.uploads.filter((r: any) => r.kind === 'bike').length === 1 ? '1 salida' : s.uploads.filter((r: any) => r.kind === 'bike').length + ' salidas'}</Txt><Icon name="chevron" size={18} color={t.muted} /></>} onPress={() => navigation.navigate('Bici')} />
          <Row pic="moto" title="Moto" right={<><Txt color={t.accentText} size={13}>{s.uploads.filter((r: any) => r.kind === 'moto').length === 1 ? '1 salida' : s.uploads.filter((r: any) => r.kind === 'moto').length + ' salidas'}</Txt><Icon name="chevron" size={18} color={t.muted} /></>} onPress={() => navigation.navigate('Moto')} />
          <Row pic="watch" title="Importar de otro reloj" right={<><Txt color={t.accentText} size={13}>GPX</Txt><Icon name="chevron" size={18} color={t.muted} /></>} onPress={() => navigation.navigate('Dispositivos')} />
          <Row pic="shoe" title="Zapatillas" right={<><Txt color={t.accentText} size={13}>{(s.shoes||[]).filter((z:any)=>!z.retired).length} en uso</Txt><Icon name="chevron" size={18} color={t.muted} /></>} onPress={() => navigation.navigate('Zapatillas')} />
          <Row pic="lock" title="Privacidad y unidades" right={<><Txt muted size={13}>{s.units}</Txt><Icon name="chevron" size={18} color={t.muted} /></>} onPress={() => setPriv(true)} last />
        </Card>
      </Screen>
      <Sheet visible={explore} onClose={() => setExplore(false)} title="Clubes">
        <Txt muted>Los clubes necesitan cuentas en línea, que llegarán en una próxima versión. De momento puedes entrenar y llevar tus estadísticas en este dispositivo.</Txt>
      </Sheet>
      <Sheet visible={!!club} onClose={() => setClub(null)} title={club ?? ''}>
        <Txt muted>Club</Txt>
        <Btn kind="ghost" label="Salir del club" onPress={() => { set({ clubs: s.clubs.filter((x) => x !== club) }); setClub(null); }} />
      </Sheet>
      <Sheet visible={priv} onClose={() => setPriv(false)} title="Privacidad">
        <Row title="Perfil privado" right={<Switch on={pv.profile} onChange={(v) => set({ priv: { ...pv, profile: v } })} />} />
        <Row title="Ocultar inicio y final" sub="Protege tu casa en el mapa" right={<Switch on={pv.hide} onChange={(v) => set({ priv: { ...pv, hide: v } })} />} />
        <Row title="Aparecer en rankings" right={<Switch on={pv.rank} onChange={(v) => set({ priv: { ...pv, rank: v } })} />} last />
      </Sheet>
    </View>
  );
}
