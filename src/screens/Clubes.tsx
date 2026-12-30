import React, { useCallback, useEffect, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Club, Rank, createClub, join, leave, listClubs, myClubIds, myId, ranking, syncKm } from '../clubs';
import { useApp } from '../theme';
import { Btn, Card, H, Hdr, Input, Screen, SegTabs, Sheet, Txt, ff } from '../ui';

const monthKm = (ups: any[]) => {
  const d = new Date(), a = new Date(d.getFullYear(), d.getMonth(), 1).getTime();
  return (ups || []).filter((r) => r.kind !== 'moto' && (r.ts || 0) >= a).reduce((x, r) => x + (r.km || 0), 0);
};
const enc = (c: { id: string; name: string }) => `${c.id}|${c.name}`;

export default function Clubes({ navigation, route }: any) {
  const { t, s, set } = useApp();
  const who = (s.fullName || s.name || 'Corredor').slice(0, 30);
  const km = monthKm(s.uploads);
  const [tab, setTab] = useState<'mis' | 'explorar'>('mis');
  const [all, setAll] = useState<Club[]>([]); const [mine, setMine] = useState<string[]>([]);
  const [loading, setLoading] = useState(true); const [err, setErr] = useState('');
  const [sel, setSel] = useState<Club | null>(null); const [rank, setRank] = useState<Rank[]>([]); const [uid, setUid] = useState('');
  const [open, setOpen] = useState(false); const [name, setName] = useState(''); const [descr, setDescr] = useState(''); const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    setLoading(true); setErr('');
    try {
      const [c, m, u] = await Promise.all([listClubs(), myClubIds(), myId()]);
      setAll(c); setMine(m); setUid(u);
      set({ clubs: c.filter((x) => m.includes(x.id)).map(enc) });
    } catch (e: any) { setErr(e?.message || 'Sin conexión.'); }
    setLoading(false);
  }, []);
  useEffect(() => { load(); }, []);
  useEffect(() => { const id = route?.params?.open; if (id && all.length) { const c = all.find((x) => x.id === id); if (c) abrir(c); } }, [route?.params?.open, all.length]);

  const abrir = async (c: Club) => {
    setSel(c); setRank([]); setErr('');
    try {
      if (mine.includes(c.id)) await syncKm(c.id, who, km);
      setRank(await ranking(c.id));
    } catch (e: any) { setErr(e?.message || 'No se pudo cargar.'); }
  };
  const unirse = async (c: Club) => {
    setBusy(true); setErr('');
    try { await join(c.id, who, km); await load(); await abrir(c); } catch (e: any) { setErr(e?.message || 'No se pudo unir.'); }
    setBusy(false);
  };
  const salir = async (c: Club) => {
    setBusy(true); setErr('');
    try { await leave(c.id); setSel(null); await load(); } catch (e: any) { setErr(e?.message || 'No se pudo salir.'); }
    setBusy(false);
  };
  const crear = async () => {
    if (name.trim().length < 2) { setErr('Pon un nombre de al menos 2 letras.'); return; }
    setBusy(true); setErr('');
    try { const c = await createClub(name, descr, who, km); setOpen(false); setName(''); setDescr(''); await load(); setTab('mis'); await abrir(c); } catch (e: any) { setErr(e?.message || 'No se pudo crear.'); }
    setBusy(false);
  };

  const list = tab === 'mis' ? all.filter((c) => mine.includes(c.id)) : all;
  return (
    <View style={{ flex: 1 }}>
      <Screen>
        <Hdr nav={navigation} title="Clubes" right={<Pressable onPress={() => { setErr(''); setOpen(true); }} style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: t.accent, alignItems: 'center', justifyContent: 'center' }}><Text style={{ color: t.onAccent, fontSize: 24 }}>+</Text></Pressable>} />
        <SegTabs options={[['mis', 'Mis clubes'], ['explorar', 'Explorar']]} value={tab} onChange={setTab} />
        {err && !sel && !open ? <Card><Txt color="#DC2626" size={13}>{err}</Txt><Btn kind="ghost" label="Reintentar" onPress={load} style={{ height: 40, marginTop: 8 }} /></Card> : null}
        {loading ? <Txt muted style={{ textAlign: 'center', padding: 20 }}>Cargando clubes…</Txt> : null}
        {!loading && !err && list.length === 0 ? (
          <Card style={{ gap: 10, alignItems: 'center', paddingVertical: 26 }}>
            <Text style={{ color: t.text, fontSize: 18, ...H }}>{tab === 'mis' ? 'Aún no estás en ningún club' : 'Todavía no hay clubes'}</Text>
            <Txt muted size={13} style={{ textAlign: 'center' }}>{tab === 'mis' ? 'Explora los clubes que hay o crea el tuyo.' : 'Sé el primero: crea un club y comparte su nombre con tus amigos.'}</Txt>
            <Btn label="Crear club" onPress={() => setOpen(true)} />
          </Card>
        ) : null}
        {list.map((c) => (
          <Card key={c.id} onPress={() => abrir(c)} style={{ gap: 4 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <Txt bold>{c.name}</Txt>
              {mine.includes(c.id) ? <Txt size={12} color={t.accentText}>Miembro</Txt> : null}
            </View>
            {c.descr ? <Txt muted size={13}>{c.descr}</Txt> : null}
            <Txt muted size={12}>{c.members} {c.members === 1 ? 'miembro' : 'miembros'}</Txt>
          </Card>
        ))}
      </Screen>

      <Sheet visible={!!sel} onClose={() => setSel(null)} title={sel?.name ?? ''}>
        {sel?.descr ? <Txt muted>{sel.descr}</Txt> : null}
        <Txt bold>Clasificación · km este mes</Txt>
        {rank.length === 0 && !err ? <Txt muted size={13}>Cargando…</Txt> : null}
        {rank.map((r, i) => (
          <View key={r.user_id} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: t.border }}>
            <Text style={{ width: 24, color: i === 0 ? t.accent : t.muted, fontSize: 15, fontFamily: ff('700') }}>{i + 1}</Text>
            <Text style={{ flex: 1, color: t.text, fontSize: 15, fontFamily: ff(r.user_id === uid ? '700' : '400') }}>{r.user_id === uid ? `${r.name} (tú)` : r.name}</Text>
            <Text style={{ color: t.text, fontSize: 15, fontFamily: ff('600') }}>{Number(r.km).toFixed(1).replace('.', ',')} km</Text>
          </View>
        ))}
        {err ? <Txt color="#DC2626" size={13}>{err}</Txt> : null}
        {sel && mine.includes(sel.id) ? <Btn kind="ghost" label="Salir del club" disabled={busy} onPress={() => salir(sel)} /> : sel ? <Btn label="Unirme al club" disabled={busy} onPress={() => unirse(sel)} /> : null}
        <Txt muted size={12}>Los km se actualizan cuando cada persona abre el club.</Txt>
      </Sheet>

      <Sheet visible={open} onClose={() => setOpen(false)} title="Crear club">
        <Input label="Nombre del club" value={name} onChangeText={setName} maxLength={40} placeholder="Ej. Corredores del barrio" />
        <Input label="Descripción (opcional)" value={descr} onChangeText={setDescr} maxLength={120} placeholder="Ej. Salimos los sábados a las 9:00" />
        {err ? <Txt color="#DC2626" size={13}>{err}</Txt> : null}
        <Btn label={busy ? 'Creando…' : 'Crear club'} disabled={busy} onPress={crear} />
      </Sheet>
    </View>
  );
}
