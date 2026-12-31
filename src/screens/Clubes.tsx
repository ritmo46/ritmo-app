import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Icon } from '../icons';
import { Image, Pressable, ScrollView, Share, Text, TextInput, View } from 'react-native';
import { pickSmallPhoto } from '../photo';
import { Club, Msg, Rank, createClub, join, leave, listClubs, listMsgs, myClubIds, myId, ranking, sendMsg, setClubPhoto, syncKm } from '../clubs';
import { useApp } from '../theme';
import { Btn, Card, H, Hdr, Input, Screen, SegTabs, Sheet, Txt, ff, PageHero } from '../ui';

const NAMEC = ['#E5192B', '#2563EB', '#16A34A', '#EA580C', '#9333EA', '#0891B2', '#CA8A04', '#DB2777'];
const monthKm = (ups: any[]) => {
  const d = new Date(), a = new Date(d.getFullYear(), d.getMonth(), 1).getTime();
  return (ups || []).filter((r) => r.kind !== 'moto' && (r.ts || 0) >= a).reduce((x, r) => x + (r.km || 0), 0);
};
const Foto = ({ c, size, accent, soft }: { c: { name: string; photo?: string | null }; size: number; accent: string; soft: string }) => c.photo
  ? <Image source={{ uri: c.photo }} style={{ width: size, height: size, borderRadius: size / 2 }} />
  : <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: soft, borderWidth: 2, borderColor: accent, alignItems: 'center', justifyContent: 'center' }}><Text style={{ color: accent, fontSize: size * 0.42, fontFamily: ff('700') }}>{(c.name || '?').trim().charAt(0).toUpperCase()}</Text></View>;
const enc = (c: { id: string; name: string }) => `${c.id}|${c.name}`;

export default function Clubes({ navigation, route }: any) {
  const { t, s, set } = useApp();
  const who = (s.fullName || s.name || 'Corredor').slice(0, 30);
  const km = monthKm(s.uploads);
  const [tab, setTab] = useState<'mis' | 'explorar'>('mis');
  const [all, setAll] = useState<Club[]>([]); const [mine, setMine] = useState<string[]>([]);
  const [loading, setLoading] = useState(true); const [err, setErr] = useState('');
  const [sel, setSel] = useState<Club | null>(null); const [rank, setRank] = useState<Rank[]>([]); const [uid, setUid] = useState('');
  const chatRef = useRef<any>(null); const [vista, setVista] = useState<'rank' | 'chat'>('rank'); const [msgs, setMsgs] = useState<Msg[]>([]); const [txt, setTxt] = useState(''); const [chatErr, setChatErr] = useState('');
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

  const cargarChat = useCallback(async (id: string) => {
    try { setMsgs(await listMsgs(id)); setChatErr(''); } catch (e: any) { setChatErr(/messages|relation|schema/i.test(e?.message || '') ? 'El chat aún no está activado en la base de datos.' : (e?.message || 'No se pudo cargar el chat.')); }
  }, []);
  useEffect(() => {
    if (!sel || vista !== 'chat' || !mine.includes(sel.id)) return;
    cargarChat(sel.id);
    const id = setInterval(() => cargarChat(sel.id), 4000);
    return () => clearInterval(id);
  }, [sel?.id, vista, mine.join(',')]);
  const invitar = async (c: Club) => {
    const msg = `Únete a mi club «${c.name}» en Ritmo. Abre https://ritmo46.github.io/ritmo-app/ → Perfil → Explorar clubes y búscalo por su nombre.`;
    try { await Share.share({ message: msg }); }
    catch { try { await (navigator as any).clipboard.writeText(msg); setErr('Invitación copiada: pégala en WhatsApp.'); } catch {} }
  };
  const enviar = async () => {
    if (!sel || !txt.trim()) return;
    const m = txt; setTxt('');
    try { await sendMsg(sel.id, who, m); await cargarChat(sel.id); } catch (e: any) { setTxt(m); setChatErr(e?.message || 'No se pudo enviar.'); }
  };
  const cambiarFoto = async () => {
    if (!sel) return; setErr('');
    const u = await pickSmallPhoto(); if (!u) return;
    try { await setClubPhoto(sel.id, u); const n = { ...sel, photo: u }; setSel(n); setAll((a) => a.map((x) => (x.id === n.id ? n : x))); } catch (e: any) { setErr(/photo|column|schema/i.test(e?.message || '') ? 'La foto del club aún no está activada en la base de datos.' : (e?.message || 'No se pudo cambiar la foto.')); }
  };
  const abrir = async (c: Club) => {
    setSel(c); setRank([]); setErr(''); setVista('rank'); setMsgs([]); setChatErr('');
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

  const [q, setQ] = useState('');
  const list = (tab === 'mis' ? all.filter((c) => mine.includes(c.id)) : all).filter((c) => !q.trim() || c.name.toLowerCase().includes(q.trim().toLowerCase()));
  return (
    <View style={{ flex: 1 }}>
      <Screen>
        <Hdr nav={navigation} title="Clubes" right={<Pressable onPress={() => { setErr(''); setOpen(true); }} style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: t.accent, alignItems: 'center', justifyContent: 'center' }}><Text style={{ color: t.onAccent, fontSize: 24 }}>+</Text></Pressable>} />
        <PageHero label="Clubes" big={String(mine.length)} unit={mine.length === 1 ? 'club' : 'clubes'} sub={`${all.length} en total · compite con tus amigos`} pic="people" action={{ label: 'Crear un club', onPress: () => { setErr(''); setOpen(true); } }} />
        <SegTabs options={[['mis', 'Mis clubes'], ['explorar', 'Explorar']]} value={tab} onChange={setTab} />
        {tab === 'explorar' ? <Input label="Buscar club" value={q} onChangeText={setQ} placeholder="Nombre del club de tu amigo" /> : null}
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
          <Card key={c.id} onPress={() => abrir(c)} style={{ gap: 4, borderColor: mine.includes(c.id) ? t.accent : t.border, borderWidth: mine.includes(c.id) ? 1.5 : 1 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <Foto c={c} size={48} accent={t.accent} soft={t.accentSoft} />
              <View style={{ flex: 1, gap: 2 }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Txt bold>{c.name}</Txt>
                  {mine.includes(c.id) ? <View style={{ backgroundColor: t.accentSoft, borderRadius: 10, paddingHorizontal: 8, paddingVertical: 2 }}><Txt size={11} bold color={t.accentText}>Miembro</Txt></View> : null}
                </View>
                {c.descr ? <Txt muted size={13}>{c.descr}</Txt> : null}
                <Txt muted size={12}>{c.members} {c.members === 1 ? 'miembro' : 'miembros'}</Txt>
              </View>
            </View>
          </Card>
        ))}
      </Screen>

      <Sheet visible={!!sel} onClose={() => setSel(null)} title={sel?.name ?? ''}>
        {sel ? (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <Foto c={sel} size={64} accent={t.accent} soft={t.accentSoft} />
            <View style={{ flex: 1, gap: 6 }}>
              {sel.descr ? <Txt muted>{sel.descr}</Txt> : null}
              {sel.owner === uid ? <Btn kind="ghost" label="Cambiar foto del club" onPress={cambiarFoto} style={{ height: 38 }} /> : null}
            </View>
          </View>
        ) : null}
        {sel ? <Btn kind="ghost" label="Invitar amigos al club" onPress={() => invitar(sel)} style={{ height: 42 }} /> : null}
        {sel && mine.includes(sel.id) ? <SegTabs options={[['rank', 'Clasificación'], ['chat', 'Chat']]} value={vista} onChange={setVista} /> : null}
        {vista === 'chat' && sel && mine.includes(sel.id) ? (
          <View style={{ gap: 8 }}>
            <View style={{ borderRadius: 20, overflow: 'hidden', backgroundColor: t.dark ? '#000000' : t.accentSoft, borderWidth: 1, borderColor: t.border }}>
              <ScrollView ref={chatRef} style={{ height: 340 }} contentContainerStyle={{ padding: 10, gap: 3 }} onContentSizeChange={() => chatRef.current?.scrollToEnd({ animated: false })}>
                {msgs.length === 0 && !chatErr ? <View style={{ alignSelf: 'center', backgroundColor: t.card, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 8, marginTop: 8 }}><Txt muted size={13}>Aún no hay mensajes. ¡Escribe el primero!</Txt></View> : null}
                {msgs.map((m, i) => {
                  const yo = m.user_id === uid; const d = new Date(m.created_at); const pd = i ? new Date(msgs[i - 1].created_at) : null;
                  const newDay = !pd || pd.toDateString() !== d.toDateString(); const first = newDay || msgs[i - 1].user_id !== m.user_id;
                  const hoy = new Date(); const ayer = new Date(Date.now() - 86400000);
                  const dayLabel = d.toDateString() === hoy.toDateString() ? 'Hoy' : d.toDateString() === ayer.toDateString() ? 'Ayer' : d.toLocaleDateString('es-ES', { day: 'numeric', month: 'long' });
                  const col = NAMEC[[...m.user_id].reduce((a, c) => a + c.charCodeAt(0), 0) % NAMEC.length];
                  const hm = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
                  const bub = yo ? t.accent : t.card; const fg = yo ? t.onAccent : t.text;
                  return (
                    <View key={m.id}>
                      {newDay ? <View style={{ alignSelf: 'center', backgroundColor: t.card, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 4, marginVertical: 8 }}><Text style={{ color: t.muted, fontSize: 12, fontFamily: ff('600') }}>{dayLabel}</Text></View> : null}
                      <View style={{ alignSelf: yo ? 'flex-end' : 'flex-start', maxWidth: '82%', marginTop: first ? 6 : 0, backgroundColor: bub, borderRadius: 12, borderTopLeftRadius: !yo && first ? 2 : 12, borderTopRightRadius: yo && first ? 2 : 12, paddingHorizontal: 10, paddingTop: 6, paddingBottom: 5 }}>
                        {!yo && first ? <Text style={{ color: col, fontSize: 12.5, fontFamily: ff('700'), marginBottom: 1 }}>{m.name}</Text> : null}
                        <Text style={{ color: fg, fontSize: 15, lineHeight: 20 }}>{m.text}<Text style={{ fontSize: 10, color: 'transparent' }}>{'  '}{hm}{yo ? ' ✓✓' : ''}</Text></Text>
                        <Text style={{ position: 'absolute', right: 8, bottom: 4, fontSize: 10.5, color: yo ? t.onAccent : t.muted, opacity: yo ? 0.8 : 1 }}>{hm}{yo ? ' ✓✓' : ''}</Text>
                      </View>
                    </View>
                  );
                })}
              </ScrollView>
            </View>
            {chatErr ? <Txt color="#DC2626" size={13}>{chatErr}</Txt> : null}
            <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
              <TextInput value={txt} onChangeText={setTxt} onSubmitEditing={enviar} maxLength={500} placeholder="Mensaje" placeholderTextColor={t.muted} style={{ flex: 1, height: 48, borderRadius: 24, backgroundColor: t.input, color: t.text, paddingHorizontal: 18, fontSize: 16 }} />
              <Pressable onPress={enviar} style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: t.accent, alignItems: 'center', justifyContent: 'center', opacity: txt.trim() ? 1 : 0.55 }}><Icon name="send" size={22} color={t.onAccent} /></Pressable>
            </View>
          </View>
        ) : (<>
        <Txt bold>Clasificación · km este mes</Txt>
        {rank.length === 0 && !err ? <Txt muted size={13}>Cargando…</Txt> : null}
        {rank.map((r, i) => (
          <View key={r.user_id} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: t.border }}>
            <Text style={{ width: 24, color: i === 0 ? t.accent : t.muted, fontSize: 15, fontFamily: ff('700') }}>{i + 1}</Text>
            <Text style={{ flex: 1, color: t.text, fontSize: 15, fontFamily: ff(r.user_id === uid ? '700' : '400') }}>{r.user_id === uid ? `${r.name} (tú)` : r.name}</Text>
            <Text style={{ color: t.text, fontSize: 15, fontFamily: ff('600') }}>{Number(r.km).toFixed(1).replace('.', ',')} km</Text>
          </View>
        ))}
        </>)}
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
