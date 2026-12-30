import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Goal, IDEAS, PERIODOS, SPORTS, Sport, TIPOS, fmtVal, history, info, periodLabel, unitOf } from '../retos';
import { useApp } from '../theme';
import { Bar, Btn, Card, Chip, H, Hdr, Input, Screen, SegTabs, Sheet, Txt, ff } from '../ui';

const DAY = 86400000;
const dmy = (ts: number) => { const d = new Date(ts); return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`; };
const parse = (v: string) => { const m = v.trim().match(/^(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{4})$/); if (!m) return NaN; const d = new Date(+m[3], +m[2] - 1, +m[1]); return d.getMonth() === +m[2] - 1 ? d.getTime() : NaN; };
const COL = { ok: '#16A34A', justo: '#EAB308', atrasado: '#DC2626', fallado: '#6B7280', futuro: '#6B7280', hecho: '' } as any;
const LAB = { ok: 'Vas bien', justo: 'Vas justo', atrasado: 'Vas atrasado', fallado: 'No conseguido', futuro: 'Empieza pronto', hecho: '¡Conseguido!' } as any;

export default function Retos({ navigation }: any) {
  const { t, s, set } = useApp();
  const goals: Goal[] = (s.goals || []).map((g: any) => ({ sport: 'todo', ...g }));
  const [tab, setTab] = useState<'act' | 'his'>('act');
  const [open, setOpen] = useState(false); const [edit, setEdit] = useState<string | null>(null);
  const [type, setType] = useState('km'); const [per, setPer] = useState<Goal['period']>('mes'); const [sport, setSport] = useState<Sport>('todo');
  const [goal, setGoal] = useState('50'); const [name, setName] = useState(''); const [from, setFrom] = useState(dmy(Date.now())); const [to, setTo] = useState(dmy(Date.now() + 29 * DAY)); const [err, setErr] = useState('');

  const rows = goals.map((g) => ({ g, i: info(s.uploads, g) }));
  const ended = (r: typeof rows[0]) => r.g.period === 'custom' && (r.i.state === 'fallado' || (r.i.state === 'hecho' && r.i.days === 0));
  const act = rows.filter((r) => !ended(r)), his = rows.filter(ended);
  const doneNow = act.filter((r) => r.i.state === 'hecho').length;

  const abrir = (g?: Goal) => {
    setErr('');
    if (g) { setEdit(g.id); setType(g.type); setPer(g.period); setSport(g.sport || 'todo'); setGoal(String(g.goal)); setName(g.t); if (g.period === 'custom') { setFrom(dmy(g.from || Date.now())); setTo(dmy(g.to || Date.now())); } }
    else { setEdit(null); setType('km'); setPer('mes'); setSport('todo'); setGoal('50'); setName(''); setFrom(dmy(Date.now())); setTo(dmy(Date.now() + 29 * DAY)); }
    setOpen(true);
  };
  const guardar = () => {
    const n = parseFloat(goal.replace(',', '.')); if (!(n > 0)) { setErr('Escribe una meta mayor que 0.'); return; }
    let f: number | undefined, tt: number | undefined;
    if (per === 'custom') { f = parse(from); tt = parse(to); if (isNaN(f) || isNaN(tt)) { setErr('Escribe las fechas como 25/01/2027.'); return; } if (tt < f) { setErr('La fecha final debe ser posterior a la inicial.'); return; } }
    const u = unitOf(type), perTxt = per === 'semana' ? 'a la semana' : per === 'mes' ? 'al mes' : per === 'año' ? 'al año' : 'en el reto';
    const g: Goal = { id: edit || 'g' + Date.now(), type, goal: n, period: per, sport, from: f, to: tt, u, t: name.trim() || (type === 'racha' ? `${n} días seguidos` : type === 'larga' ? `Una salida de ${n} km` : `${n} ${u} ${perTxt}`) };
    set({ goals: edit ? goals.map((x) => (x.id === edit ? g : x)) : [...goals, g] }); setOpen(false);
  };
  const idea = (x: Omit<Goal, 'id'>) => set({ goals: [...goals, { ...x, id: 'g' + Date.now(), u: unitOf(x.type) }] });
  const del = (id: string) => set({ goals: goals.filter((g) => g.id !== id) });

  const card = ({ g, i }: typeof rows[0]) => {
    const u = unitOf(g.type), hecho = i.state === 'hecho', hist = history(s.uploads, g);
    const c = hecho ? t.accent : COL[i.state];
    return (
      <Card key={g.id} style={{ gap: 10, borderColor: hecho ? t.accent : t.border }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
          <View style={{ flex: 1 }}><Txt bold size={16}>{g.t}</Txt><Txt muted size={12}>{periodLabel(g)} · {SPORTS.find((x) => x[0] === g.sport)?.[1] || 'Todo'}</Txt></View>
          <View style={{ backgroundColor: hecho ? t.accentSoft : t.border, borderRadius: 10, paddingHorizontal: 9, height: 22, justifyContent: 'center' }}><Text style={{ fontSize: 11, color: c, fontFamily: ff('700') }}>{LAB[i.state]}</Text></View>
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 6 }}>
          <Text style={{ color: t.text, fontSize: 32, ...H }}>{fmtVal(i.done, g.type)}</Text>
          <Txt muted size={14}>de {fmtVal(g.goal, g.type)} {u}</Txt>
          <View style={{ flex: 1 }} /><Text style={{ color: c, fontSize: 18, fontFamily: ff('700') }}>{Math.round(i.pct)} %</Text>
        </View>
        <Bar pct={i.pct} h={10} color={c || t.accent} />
        {hecho ? <Txt size={13} color={t.accentText} bold>🏆 ¡Reto conseguido! {g.period !== 'custom' ? 'Se reinicia con el siguiente periodo.' : ''}</Txt> : i.state === 'fallado' ? <Txt muted size={13}>El plazo terminó antes de llegar a la meta.</Txt> : (
          <Txt muted size={13}>Te faltan {fmtVal(i.left, g.type)} {u}{i.days ? ` · ${i.days} ${i.days === 1 ? 'día' : 'días'}` : ''}{i.days > 1 && (g.type === 'km' || g.type === 'tiempo') ? ` · unos ${fmtVal(i.need, g.type)} ${u} al día` : ''}</Txt>
        )}
        {hist.length ? <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}><Txt muted size={12}>Últimos periodos</Txt>{hist.map((h, k) => <View key={k} style={{ width: 12, height: 12, borderRadius: 6, backgroundColor: h ? t.accent : 'transparent', borderWidth: 1.5, borderColor: h ? t.accent : t.border }} />)}</View> : null}
        <View style={{ flexDirection: 'row', gap: 18 }}>
          <Pressable onPress={() => abrir(g)}><Txt size={13} color={t.accentText} bold>Editar</Txt></Pressable>
          <Pressable onPress={() => del(g.id)}><Txt muted size={13} style={{ textDecorationLine: 'underline' }}>Eliminar</Txt></Pressable>
        </View>
      </Card>
    );
  };

  return (
    <View style={{ flex: 1 }}>
      <Screen>
        <Hdr nav={navigation} title="Retos" right={<Pressable onPress={() => abrir()} style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: t.accent, alignItems: 'center', justifyContent: 'center' }}><Text style={{ color: t.onAccent, fontSize: 24 }}>+</Text></Pressable>} />
        <SegTabs options={[['act', `Activos${act.length ? ' · ' + act.length : ''}`], ['his', 'Historial']]} value={tab} onChange={setTab} />
        {tab === 'act' && act.length ? <Card style={{ flexDirection: 'row', justifyContent: 'space-around', paddingVertical: 12 }}><View style={{ alignItems: 'center' }}><Text style={{ color: t.text, fontSize: 26, ...H }}>{act.length}</Text><Txt muted size={12}>activos</Txt></View><View style={{ alignItems: 'center' }}><Text style={{ color: t.accent, fontSize: 26, ...H }}>{doneNow}</Text><Txt muted size={12}>conseguidos</Txt></View><View style={{ alignItems: 'center' }}><Text style={{ color: t.text, fontSize: 26, ...H }}>{act.length - doneNow}</Text><Txt muted size={12}>en curso</Txt></View></Card> : null}
        {tab === 'act' ? (
          <>
            {act.map(card)}
            {act.length < 3 ? (
              <Card style={{ gap: 10 }}>
                <Txt bold>{act.length === 0 ? 'Empieza con una idea' : 'Más ideas de retos'}</Txt>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>{IDEAS.filter((x) => !goals.some((g) => g.t === x.t)).slice(0, 5).map((x) => <Chip key={x.t} label={'+ ' + x.t} onPress={() => idea(x)} />)}</View>
                <Btn label="Crear mi propio reto" onPress={() => abrir()} />
              </Card>
            ) : null}
          </>
        ) : (his.length ? his.map(card) : <Card><Txt muted>Aquí aparecerán los retos con fechas que ya hayan terminado, conseguidos o no.</Txt></Card>)}
        <Card style={{ gap: 4 }}><Txt bold>Retos con amigos</Txt><Txt muted size={13}>Únete a un club y compite en la clasificación de km del mes.</Txt><Btn kind="ghost" label="Ver clubes" onPress={() => navigation.navigate('Clubes')} style={{ height: 40, marginTop: 6 }} /></Card>
      </Screen>
      <Sheet visible={open} onClose={() => setOpen(false)} title={edit ? 'Editar reto' : 'Nuevo reto'}>
        <Input label="Nombre (opcional)" value={name} onChangeText={setName} placeholder="Ej. Mi reto de enero" />
        <Txt muted size={12}>¿Qué quieres conseguir?</Txt>
        <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>{TIPOS.map((x) => <Chip key={x.k} label={x.l} on={type === x.k} onPress={() => setType(x.k)} />)}</View>
        <Txt muted size={12}>{TIPOS.find((x) => x.k === type)?.hint}</Txt>
        <Txt muted size={12}>Deporte</Txt>
        <View style={{ flexDirection: 'row', gap: 8 }}>{SPORTS.map(([k, l]) => <Chip key={k} label={l} on={sport === k} onPress={() => setSport(k)} />)}</View>
        <Txt muted size={12}>¿Cuándo?</Txt>
        <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>{PERIODOS.map(([k, l]) => <Chip key={k} label={l} on={per === k} onPress={() => setPer(k)} />)}</View>
        {per === 'custom' ? <View style={{ flexDirection: 'row', gap: 10 }}><View style={{ flex: 1 }}><Input label="Desde" value={from} onChangeText={setFrom} placeholder="25/01/2027" /></View><View style={{ flex: 1 }}><Input label="Hasta" value={to} onChangeText={setTo} placeholder="25/02/2027" /></View></View> : null}
        <Input label={`Meta (${unitOf(type)})`} value={goal} onChangeText={setGoal} keyboardType="decimal-pad" />
        {err ? <Txt color="#DC2626" size={13}>{err}</Txt> : null}
        <Btn label={edit ? 'Guardar cambios' : 'Crear reto'} onPress={guardar} />
      </Sheet>
    </View>
  );
}
