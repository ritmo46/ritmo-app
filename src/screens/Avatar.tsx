import React from 'react';
import { Image, Pressable, Text, View } from 'react-native';
import { pickPhoto } from '../photo';
import { AvatarFace, Bike, Moto, Runner } from '../Avatar';
import { Icon } from '../icons';
import { useApp } from '../theme';
import { Input, Btn, Card, Chip, Hdr, Label, Screen, Txt, ff } from '../ui';

const PIEL = ['#FFDDB5', '#F0C38E', '#E6B08C', '#C68642', '#8D5524', '#5C3A1E'];
const GORRA = ['#E5192B', '#F5F5F5', '#0A0A0A', '#FF4D5E', '#2563EB', '#FACC15'];
const MOTO = ['#0A0A0A', '#E5192B', '#2563EB', '#F5F5F5', '#16A34A', '#EA580C'];
const CASCO = ['#E5192B', '#0A0A0A', '#F5F5F5', '#2563EB', '#FACC15', '#16A34A'];
const PELO = [['corto', 'Corto'], ['largo', 'Largo'], ['coleta', 'Coleta'], ['rizado', 'Rizado'], ['rapado', 'Rapado']];
const PELOC = ['#1A1110', '#2B1B12', '#5A3A1E', '#9A6B3A', '#C9A24A', '#D7D7D7', '#B5382A'];
const BARBA = [['no', 'Sin barba'], ['corta', 'Corta'], ['larga', 'Larga']];
const CABEZA = [['gorra', 'Gorra'], ['cinta', 'Cinta'], ['nada', 'Nada']];
const CAM = ['#F5F5F5', '#0A0A0A', '#E5192B', '#555555', '#2563EB', '#FACC15'];
export default function AvatarScreen({ navigation }: any) {
  const { t, s, set } = useApp();
  const Pal = ({ title, list, cur, k }: { title: string; list: string[]; cur: string; k: 'skin' | 'cap' | 'shirt' | 'motoColor' | 'helmet' | 'hairColor' }) => (
    <View style={{ gap: 8 }}><Label>{title}</Label><View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>{list.map((c) => <Pressable key={c} onPress={() => set({ [k]: c } as any)} style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: c, borderWidth: cur === c ? 3 : 1, borderColor: cur === c ? t.accent : t.border, alignItems: 'center', justifyContent: 'center' }}>{cur === c ? <Text style={{ color: c === '#F5F5F5' || c === '#FACC15' || c === '#FFDDB5' ? '#000' : '#fff', fontWeight: '700' }}>✓</Text> : null}</Pressable>)}</View></View>
  );
  const rnd = () => { const r = (a: string[]) => a[Math.floor(Math.random() * a.length)]; set({ skin: r(PIEL), cap: r(GORRA), shirt: r(CAM), motoColor: r(MOTO), helmet: r(CASCO), hair: r(PELO.map((x) => x[0])), hairColor: r(PELOC), beard: r(BARBA.map((x) => x[0])), glasses: Math.random() < 0.35, head: r(CABEZA.map((x) => x[0])) }); };
  return (
    <View style={{ flex: 1 }}>
      <Screen>
        <Hdr nav={navigation} title="Tu avatar" center />
        <Card style={{ flexDirection: 'row', justifyContent: 'space-around', alignItems: 'flex-end', paddingVertical: 24 }}>
          <View style={{ alignItems: 'center', gap: 8 }}><Runner size={130} /><Txt muted size={12}>Corriendo</Txt></View>
          <View style={{ alignItems: 'center', gap: 8 }}><Bike size={100} /><Txt muted size={12}>En bici</Txt></View>
          <View style={{ alignItems: 'center', gap: 8 }}><Moto size={74} /><Txt muted size={12}>En moto</Txt></View>
        </Card>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14, marginBottom: 6 }}>
          <View style={{ width: 72, height: 72, borderRadius: 36, overflow: 'hidden', borderWidth: 2, borderColor: t.accent, backgroundColor: t.accentSoft, alignItems: 'center', justifyContent: 'center' }}>{s.photo ? <Image source={{ uri: s.photo }} style={{ width: 72, height: 72 }} /> : (s.avatarKind === 'moto' ? <Moto size={52} /> : s.avatarKind === 'bike' ? <Bike size={52} /> : <Runner size={60} />)}</View>
          <View style={{ flex: 1, gap: 8 }}>
            <Btn kind="ghost" label={s.photo ? 'Cambiar foto de perfil' : 'Subir foto de perfil'} onPress={async () => { const u = await pickPhoto({ square: true }); if (u) set({ photo: u }); }} style={{ height: 42 }} />
            {s.photo ? <Btn kind="ghost" label="Quitar foto (usar avatar)" onPress={() => set({ photo: null })} style={{ height: 42 }} /> : null}
          </View>
        </View>
        {!s.photo ? <View style={{ gap: 8 }}><Label>Avatar de la foto de perfil</Label><View style={{ flexDirection: 'row', gap: 8 }}><Chip label="Corredor" on={s.avatarKind !== 'moto' && s.avatarKind !== 'bike'} onPress={() => set({ avatarKind: 'run' })} /><Chip label="Bici" on={s.avatarKind === 'bike'} onPress={() => set({ avatarKind: 'bike' })} /><Chip label="Moto" on={s.avatarKind === 'moto'} onPress={() => set({ avatarKind: 'moto' })} /></View></View> : null}
        <Input label="Nombre y apellidos" value={s.fullName || s.name} onChangeText={(v) => set({ fullName: v, name: v.trim().split(' ')[0] || 'Corredor' })} placeholder="Tu nombre" />
        <Input label="Ciudad" value={s.city} onChangeText={(v) => set({ city: v })} placeholder="Tu ciudad" />
        <Pal title="Piel" list={PIEL} cur={s.skin} k="skin" />
        <View style={{ gap: 8 }}><Label>Estilo del avatar</Label><View style={{ flexDirection: 'row', gap: 8 }}><Chip label="Original" on={s.avStyle === 'original'} onPress={() => set({ avStyle: 'original' })} /><Chip label="Clásico" on={s.avStyle === 'clasico'} onPress={() => set({ avStyle: 'clasico' })} /><Chip label="Realista" on={s.avStyle === 'real'} onPress={() => set({ avStyle: 'real' })} /></View></View>
        <View style={{ gap: 8 }}><Label>Pelo</Label><View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>{PELO.map(([v, l]) => <Chip key={v} label={l} on={s.hair === v} onPress={() => set({ hair: v })} />)}</View></View>
        <Pal title="Color del pelo" list={PELOC} cur={s.hairColor} k="hairColor" />
        <View style={{ gap: 8 }}><Label>Barba</Label><View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>{BARBA.map(([v, l]) => <Chip key={v} label={l} on={s.beard === v} onPress={() => set({ beard: v })} />)}</View></View>
        <View style={{ gap: 8 }}><Label>Gafas de sol</Label><View style={{ flexDirection: 'row', gap: 8 }}><Chip label="Sin gafas" on={!s.glasses} onPress={() => set({ glasses: false })} /><Chip label="Con gafas" on={!!s.glasses} onPress={() => set({ glasses: true })} /></View></View>
        <View style={{ gap: 8 }}><Label>En la cabeza (al correr)</Label><View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>{CABEZA.map(([v, l]) => <Chip key={v} label={l} on={s.head === v} onPress={() => set({ head: v })} />)}</View></View>
        <Pal title="Color de gorra, cinta y detalles" list={GORRA} cur={s.cap} k="cap" />
        <Pal title="Camiseta" list={CAM} cur={s.shirt} k="shirt" />
        <Pal title="Color de la moto" list={MOTO} cur={s.motoColor} k="motoColor" />
        <Pal title="Color del casco" list={CASCO} cur={s.helmet} k="helmet" />
        <View style={{ flexDirection: 'row', gap: 10, marginTop: 8 }}><Btn kind="ghost" label="Aleatorio" onPress={rnd} style={{ flex: 1 }} /><Btn label="Guardar avatar" onPress={() => navigation.goBack()} style={{ flex: 2 }} /></View>
      </Screen>
    </View>
  );
}
