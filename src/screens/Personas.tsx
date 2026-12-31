import React, { useCallback, useEffect, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Person, ensureProfile, follow, followersList, followingIds, followingList, search, unfollow } from '../social';
import { Pic } from '../Pic';
import { useApp } from '../theme';
import { Btn, Card, H, Hdr, Input, PageHero, Screen, SegTabs, Txt, ff } from '../ui';

// Buscar personas, seguirlas y ver quién te sigue.
export default function Personas({ navigation, route }: any) {
  const { t, s, set } = useApp();
  const [tab, setTab] = useState<'buscar' | 'siguiendo' | 'seguidores'>(route?.params?.tab || 'buscar');
  const [q, setQ] = useState(''); const [res, setRes] = useState<Person[]>([]); const [ids, setIds] = useState<string[]>([]);
  const [lst, setLst] = useState<Person[] | null>(null); const [me, setMe] = useState(''); const [err, setErr] = useState('');
  const priv = !!s.priv?.profile;
  const load = useCallback(async () => {
    setErr('');
    try {
      if (!priv) { setMe(await ensureProfile(s.fullName || s.name || 'Corredor')); if (!(s as any).social) set({ social: true } as any); }
      setIds(await followingIds());
      if (tab === 'siguiendo') setLst(await followingList()); else if (tab === 'seguidores') setLst(await followersList());
    } catch (e: any) { setErr(/profiles|follows|relation|schema/i.test(e?.message || '') ? 'Seguidores aún no está activado en el servidor. Falta ejecutar el SQL de seguidores en Supabase.' : e?.message || 'No se pudo cargar.'); setLst([]); }
  }, [tab, priv]);
  useEffect(() => { setLst(null); load(); }, [load]);
  useEffect(() => { if (tab !== 'buscar') return; const id = setTimeout(() => { search(q).then(setRes).catch(() => setRes([])); }, 350); return () => clearTimeout(id); }, [q, tab]);
  const toggle = async (p: Person) => {
    const on = ids.includes(p.user_id);
    setIds((x) => (on ? x.filter((i) => i !== p.user_id) : [...x, p.user_id]));
    try { on ? await unfollow(p.user_id) : await follow(p.user_id); if (tab !== 'buscar') load(); } catch { load(); }
  };
  const fila = (p: Person) => (
    <Card key={p.user_id} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, borderRadius: 22, paddingVertical: 12 }}>
      <View style={{ width: 46, height: 46, borderRadius: 23, backgroundColor: t.accent, alignItems: 'center', justifyContent: 'center' }}><Text style={{ color: t.onAccent, fontSize: 18, fontFamily: ff('700') }}>{(p.name || '?').trim().charAt(0).toUpperCase()}</Text></View>
      <View style={{ flex: 1 }}><Txt bold>{p.name}</Txt><Txt muted size={12}>@{p.username}</Txt></View>
      <Pressable onPress={() => toggle(p)} style={{ height: 38, paddingHorizontal: 16, borderRadius: 19, justifyContent: 'center', backgroundColor: ids.includes(p.user_id) ? t.accentSoft : t.accent }}>
        <Text style={{ color: ids.includes(p.user_id) ? t.accentText : t.onAccent, fontSize: 13, fontFamily: ff('700') }}>{ids.includes(p.user_id) ? 'Siguiendo' : 'Seguir'}</Text>
      </Pressable>
    </Card>
  );
  return (
    <Screen>
      <Hdr nav={navigation} title="Personas" center />
      <PageHero label="Tu usuario" big={me ? '@' + me : priv ? 'Privado' : '…'} sub={priv ? 'Tu perfil es privado: nadie puede encontrarte. Cámbialo en Perfil → Privacidad.' : 'Comparte tu usuario para que tus amigos te encuentren.'} pic="people" />
      <SegTabs options={[['buscar', 'Buscar'], ['siguiendo', 'Siguiendo'], ['seguidores', 'Seguidores']]} value={tab} onChange={setTab} />
      {err ? <Card style={{ gap: 8 }}><Txt color="#DC2626" size={13}>{err}</Txt><Btn kind="ghost" label="Reintentar" onPress={load} style={{ height: 40 }} /></Card> : null}
      {tab === 'buscar' ? (<>
        <Input label="Buscar por nombre o @usuario" value={q} onChangeText={setQ} placeholder="Ej. marta" />
        {q.trim().length >= 2 && res.length === 0 && !err ? <Txt muted size={13} style={{ textAlign: 'center' }}>No se ha encontrado a nadie con ese nombre.</Txt> : null}
        {res.map(fila)}
      </>) : (<>
        {lst === null && !err ? <Txt muted style={{ textAlign: 'center', padding: 20 }}>Cargando…</Txt> : null}
        {lst && lst.length === 0 && !err ? <Card style={{ alignItems: 'center', gap: 6, paddingVertical: 24 }}><Text style={{ color: t.text, fontSize: 17, ...H }}>{tab === 'siguiendo' ? 'Aún no sigues a nadie' : 'Todavía no tienes seguidores'}</Text><Txt muted size={13} style={{ textAlign: 'center' }}>{tab === 'siguiendo' ? 'Busca a tus amigos en la pestaña Buscar.' : 'Comparte tu usuario con tus amigos para que te sigan.'}</Txt></Card> : null}
        {(lst || []).map(fila)}
      </>)}
    </Screen>
  );
}
