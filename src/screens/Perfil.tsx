import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { AvatarFace, Bike, Moto, Runner } from '../Avatar';
import { Image } from 'react-native';
import { Icon } from '../icons';
import { useApp } from '../theme';
import { badges } from '../logros';
import { RANGOS, kmOf, rankOf } from '../rangos';
import { RankBadge } from '../RankBadge';
import { Btn, Card, Circle, H, PlusChip, Row, Screen, Sheet, Switch, Txt, ff, Section } from '../ui';

export default function Perfil({ navigation }: any) {
  const { t, s, set } = useApp();
  const [explore, setExplore] = useState(false); const [priv, setPriv] = useState(false); const [club, setClub] = useState<string | null>(null);
  const mine: any[] = (s.clubs || []).map((x: string) => { const [id, ...r] = x.split('|'); const n = r.join('|') || 'Club'; return { id, n, ini: n.slice(0, 2).toUpperCase(), info: 'Ver clasificación' }; });
  const pv = s.priv; const dep = (s.avatarKind || 'run') as 'run' | 'bike' | 'moto'; const rk = rankOf(kmOf(s.uploads, dep), dep);
  return (
    <View style={{ flex: 1 }}>
      <Screen>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <Circle onPress={() => navigation.navigate('Ajustes')}><Icon name="gear" size={20} color={t.text} /></Circle>
          <Circle onPress={() => navigation.navigate('Retos')}><Icon name="flag" size={20} color={t.text} /></Circle>
          <Circle onPress={() => navigation.navigate('Tiempo')}><Icon name="run" size={20} color={t.text} /></Circle>
          <Text style={{ color: t.text, fontSize: 28, ...H }}>Perfil</Text>
        </View>
        <Card style={{ gap: 14 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
            <View style={{ width: 80, height: 80, borderRadius: 40, borderWidth: 3, borderColor: t.accent, backgroundColor: t.accentSoft, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>{s.photo ? <Image source={{ uri: s.photo }} style={{ width: 80, height: 80 }} /> : (s.avatarKind === 'moto' ? <Moto size={60} /> : s.avatarKind === 'bike' ? <Bike size={60} /> : <Runner size={66} />)}</View>
            <View style={{ flex: 1, gap: 2 }}><View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}><Text style={{ color: t.text, fontSize: 22, ...H }}>{s.fullName || s.name}</Text>{s.plus ? <PlusChip /> : null}</View><Txt muted size={13}>@{(s.fullName || s.name).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '')}{s.city ? ' · ' + s.city : ''}</Txt><View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}><RankBadge kind={dep} tier={rk.i} size={22} /><Txt size={12} color={t.accentText} bold>{rk.name} · {RANGOS[dep].n}</Txt></View></View>
          </View>
          <Btn kind="ghost" label="Editar avatar y perfil" onPress={() => navigation.navigate('Avatar')} style={{ height: 44 }} />
        </Card>
        <View style={{ flexDirection: 'row' }}>{[[String(s.uploads.filter((r: any) => r.kind !== 'moto').length), 'carreras'], [s.uploads.filter((r: any) => r.kind !== 'moto').reduce((a: number, r: any) => a + (r.km || 0), 0).toFixed(1).replace('.', ','), 'km totales'], ['0', 'seguidores'], ['0', 'siguiendo']].map(([v, l]) => <View key={l} style={{ flex: 1, alignItems: 'center' }}><Text style={{ color: t.text, fontSize: 18, ...H }}>{v}</Text><Txt muted size={11}>{l}</Txt></View>)}</View>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}><Section>Mis clubes</Section><Pressable onPress={() => navigation.navigate('Clubes')}><Text style={{ color: t.accentText, fontSize: 13, fontFamily: ff('600') }}>Explorar clubes</Text></Pressable></View>
        <Card style={{ paddingVertical: 4 }}>
          {mine.length === 0 ? <Txt muted style={{ padding: 12 }}>No estás en ningún club.</Txt> : null}
          {mine.map((c, i) => <Pressable key={c.n} onPress={() => navigation.navigate('Clubes', { open: c.id })} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, borderBottomWidth: i < mine.length - 1 ? 1 : 0, borderBottomColor: t.border }}><View style={{ width: 40, height: 40, borderRadius: 10, backgroundColor: i ? t.card : t.accent, borderWidth: i ? 1 : 0, borderColor: t.border, alignItems: 'center', justifyContent: 'center' }}><Text style={{ color: i ? t.text : t.onAccent, fontFamily: ff('700') }}>{c.ini}</Text></View><View style={{ flex: 1 }}><Txt bold>{c.n}</Txt><Txt muted size={12}>{c.info}</Txt></View><Icon name="chevron" size={18} color={t.muted} /></Pressable>)}
        </Card>
        <Card style={{ paddingVertical: 2 }}>
          <Row title="Mis rangos" right={<><RankBadge kind={dep} tier={rk.i} size={22} /><Txt color={t.accentText} size={13}>{rk.name}</Txt><Icon name="chevron" size={18} color={t.muted} /></>} onPress={() => navigation.navigate('Rangos')} />
          <Row title="Récords y logros" right={<><Txt color={t.accentText} size={13}>{badges(s.uploads).filter((b) => b.done).length}/{badges(s.uploads).length}</Txt><Icon name="chevron" size={18} color={t.muted} /></>} onPress={() => navigation.navigate('Logros')} />
          <Row title="Subir actividad" right={<><Txt color={t.accentText} size={13}>{s.uploads.length ? s.uploads.length + ' subidas' : 'GPX o manual'}</Txt><Icon name="chevron" size={18} color={t.muted} /></>} onPress={() => navigation.navigate('Subir')} />
          <Row title="Bicicleta" right={<><Txt color={t.accentText} size={13}>{s.uploads.filter((r: any) => r.kind === 'bike').length} salidas</Txt><Icon name="chevron" size={18} color={t.muted} /></>} onPress={() => navigation.navigate('Bici')} />
          <Row title="Moto" right={<><Txt color={t.accentText} size={13}>{s.uploads.filter((r: any) => r.kind === 'moto').length} salidas</Txt><Icon name="chevron" size={18} color={t.muted} /></>} onPress={() => navigation.navigate('Moto')} />
          <Row title="Importar de otro reloj" right={<><Txt color={t.accentText} size={13}>GPX</Txt><Icon name="chevron" size={18} color={t.muted} /></>} onPress={() => navigation.navigate('Dispositivos')} />
          <Row title="Zapatillas" right={<><Txt color={t.accentText} size={13}>{(s.shoes||[]).filter((z:any)=>!z.retired).length} en uso</Txt><Icon name="chevron" size={18} color={t.muted} /></>} onPress={() => navigation.navigate('Zapatillas')} />
          <Row title="Privacidad y unidades" right={<><Txt muted size={13}>{s.units}</Txt><Icon name="chevron" size={18} color={t.muted} /></>} onPress={() => setPriv(true)} last />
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
