import React, { useCallback, useEffect, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { FeedItem, giveKudos, listFeed, removeKudos } from '../feed';
import { myId } from '../clubs';
import { Pic } from '../Pic';
import { useApp } from '../theme';
import { Btn, Card, H, Hdr, PageHero, Screen, Txt, ff } from '../ui';

const ago = (iso: string) => { const m = Math.max(0, Math.round((Date.now() - Date.parse(iso)) / 60000)); return m < 1 ? 'ahora' : m < 60 ? `hace ${m} min` : m < 1440 ? `hace ${Math.round(m / 60)} h` : `hace ${Math.round(m / 1440)} d`; };
const SP: Record<string, string> = { run: 'ha salido a correr', bike: 'ha salido en bici', moto: 'ha salido en moto' };

export default function Feed({ navigation }: any) {
  const { t } = useApp();
  const [list, setList] = useState<FeedItem[] | null>(null); const [err, setErr] = useState(''); const [uid, setUid] = useState('');
  const load = useCallback(async () => {
    setErr('');
    try { setUid(await myId()); setList(await listFeed()); }
    catch (e: any) { setList([]); setErr(/feed|kudos|relation|schema/i.test(e?.message || '') ? 'La actividad de amigos aún no está activada en el servidor. Falta crear las tablas "feed" y "kudos" en Supabase.' : e?.message || 'No se pudo cargar.'); }
  }, []);
  useEffect(() => { load(); }, [load]);
  const kudo = async (it: FeedItem) => {
    setList((l) => (l || []).map((x) => (x.id === it.id ? { ...x, mine: !x.mine, kudos: x.kudos + (x.mine ? -1 : 1) } : x)));
    try { it.mine ? await removeKudos(it.id) : await giveKudos(it.id); } catch { load(); }
  };
  return (
    <Screen>
      <Hdr nav={navigation} title="Amigos" center />
      <PageHero label="Tus clubes" big={String((list || []).length)} unit={(list || []).length === 1 ? 'actividad' : 'actividades'} sub="Lo último de la gente de tus clubes. Dales kudos." pic="people" />
      <Btn kind="ghost" label="Buscar personas a las que seguir" onPress={() => navigation.navigate('Personas')} style={{ height: 44 }} />
      {err ? <Card style={{ gap: 8 }}><Txt color="#DC2626" size={13}>{err}</Txt><Btn kind="ghost" label="Reintentar" onPress={load} style={{ height: 40 }} /></Card> : null}
      {list === null ? <Txt muted style={{ textAlign: 'center', padding: 20 }}>Cargando…</Txt> : null}
      {list && !err && list.length === 0 ? (
        <Card style={{ gap: 10, alignItems: 'center', paddingVertical: 26 }}>
          <Text style={{ color: t.text, fontSize: 18, ...H }}>Todavía no hay actividad</Text>
          <Txt muted size={13} style={{ textAlign: 'center' }}>Únete a un club: cuando tú o tus compañeros guardéis una salida, aparecerá aquí.</Txt>
          <Btn label="Ver clubes" onPress={() => navigation.navigate('Clubes')} />
        </Card>
      ) : null}
      {(list || []).map((it) => {
        const own = it.user_id === uid;
        return (
          <Card key={it.id} style={{ gap: 12, borderRadius: 24 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <View style={{ width: 46, height: 46, borderRadius: 23, backgroundColor: t.accent, alignItems: 'center', justifyContent: 'center' }}><Text style={{ color: t.onAccent, fontSize: 18, fontFamily: ff('700') }}>{(it.name || '?').trim().charAt(0).toUpperCase()}</Text></View>
              <View style={{ flex: 1 }}><Txt bold>{own ? `${it.name} (tú)` : it.name}</Txt><Txt muted size={12}>{SP[it.kind] || 'ha entrenado'} · {ago(it.created_at)}</Txt></View>
              <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: t.accentSoft, alignItems: 'center', justifyContent: 'center' }}><Pic name={it.kind === 'moto' ? 'moto' : it.kind === 'bike' ? 'bike' : 'shoe'} size={24} /></View>
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 8 }}>
              <Text style={{ color: t.text, fontSize: 34, ...H }}>{String(it.km).replace('.', ',')}<Text style={{ fontSize: 15, color: t.muted }}> km</Text></Text>
              <Txt muted size={14}>{it.time}</Txt><View style={{ flex: 1 }} />
              <Txt muted size={13}>{it.title}</Txt>
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <Pressable disabled={own} onPress={() => kudo(it)} style={{ height: 40, paddingHorizontal: 16, borderRadius: 20, flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: it.mine ? t.accent : t.accentSoft, opacity: own ? 0.6 : 1 }}>
                <Pic name="heart" size={20} c={it.mine ? t.onAccent : t.accent} d={it.mine ? t.accent : t.accentSoft} />
                <Text style={{ color: it.mine ? t.onAccent : t.accentText, fontSize: 14, fontFamily: ff('700') }}>{own ? 'Tus kudos' : it.mine ? 'Kudos dados' : 'Dar kudos'}</Text>
              </Pressable>
              <Txt muted size={13}>{it.kudos} {it.kudos === 1 ? 'kudos' : 'kudos'}</Txt>
            </View>
          </Card>
        );
      })}
    </Screen>
  );
}
