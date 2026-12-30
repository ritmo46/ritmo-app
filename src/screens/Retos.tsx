import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { daysLeft, fmtKm, progress } from '../stats';
import { useApp } from '../theme';
import { Bar, Btn, Card, Chip, H, Hdr, Input, Screen, Sheet, Txt, ff } from '../ui';

const TIPOS: [string, string, string][] = [['km', 'Kilómetros', 'km'], ['salidas', 'Nº de salidas', 'salidas'], ['larga', 'Salida más larga', 'km']];
export default function Retos({ navigation }: any) {
  const { t, s, set } = useApp();
  const [open, setOpen] = useState(false); const [type, setType] = useState('km'); const [per, setPer] = useState('mes'); const [goal, setGoal] = useState('50'); const [name, setName] = useState('');
  const goals = (s.goals || []).map((g: any) => { const done = progress(s.uploads, g); return { ...g, done, ok: done >= g.goal }; });
  const first = goals.find((g: any) => !g.ok);
  const add = () => {
    const n = parseFloat(goal.replace(',', '.')); if (!(n > 0)) return;
    const u = TIPOS.find((x) => x[0] === type)!;
    set({ goals: [...(s.goals || []), { id: 'g' + Date.now(), type, period: per, goal: n, u: u[2], t: name.trim() || `${n} ${u[2]} ${per === 'mes' ? 'al mes' : 'a la semana'}` }] });
    setName(''); setOpen(false);
  };
  return (
    <View style={{ flex: 1 }}>
      <Screen>
        <Hdr nav={navigation} title="Retos" right={<Pressable onPress={() => setOpen(true)} style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: t.accent, alignItems: 'center', justifyContent: 'center' }}><Text style={{ color: t.onAccent, fontSize: 24 }}>+</Text></Pressable>} />
        {first ? <Card style={{ gap: 8 }}><Txt muted size={12}>Reto {first.period === 'mes' ? 'del mes' : 'de la semana'} · {daysLeft(first.period)} días restantes</Txt><Text style={{ color: t.text, fontSize: 22, ...H }}>{first.t}</Text><Bar pct={Math.min(100, (first.done / first.goal) * 100)} h={10} /><View style={{ flexDirection: 'row', justifyContent: 'space-between' }}><Txt muted size={13}>{fmtKm(first.done)} de {first.goal} {first.u}</Txt><Txt bold size={13} color={t.accent}>Faltan {fmtKm(first.goal - first.done)} {first.u}</Txt></View></Card> : null}
        {goals.length === 0 ? (
          <Card style={{ gap: 10, alignItems: 'center', paddingVertical: 26 }}>
            <Text style={{ color: t.text, fontSize: 18, ...H }}>Crea tu primer reto</Text>
            <Txt muted size={13} style={{ textAlign: 'center' }}>Ponte una meta (por ejemplo 100 km al mes) y verás cómo avanzas con cada carrera que grabes o subas.</Txt>
            <Btn label="Crear reto" onPress={() => setOpen(true)} />
          </Card>
        ) : goals.map((r: any) => (
          <Card key={r.id} style={{ gap: 6 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}><Txt bold>{r.t}</Txt><View style={{ backgroundColor: r.ok ? t.accentSoft : t.border, borderRadius: 10, paddingHorizontal: 8, height: 20, justifyContent: 'center' }}><Text style={{ fontSize: 11, color: r.ok ? t.accentText : t.muted, fontFamily: ff('600') }}>{r.ok ? 'Completado' : 'En curso'}</Text></View></View>
            <Txt muted size={13}>{r.period === 'mes' ? 'Este mes' : 'Esta semana'}</Txt>
            <Bar pct={Math.min(100, (r.done / r.goal) * 100)} h={6} />
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}><Pressable onPress={() => set({ goals: s.goals.filter((g: any) => g.id !== r.id) })}><Txt muted size={12} style={{ textDecorationLine: 'underline' }}>Eliminar</Txt></Pressable><Txt muted size={12}>{fmtKm(r.done)} / {r.goal} {r.u}</Txt></View>
          </Card>
        ))}
        <Card style={{ gap: 4 }}><Txt bold>Clasificación con amigos</Txt><Txt muted size={13}>Únete a un club y compite en la clasificación de km del mes con tus amigos.</Txt><Btn kind="ghost" label="Ver clubes" onPress={() => navigation.navigate('Clubes')} style={{ height: 40, marginTop: 6 }} /></Card>
      </Screen>
      <Sheet visible={open} onClose={() => setOpen(false)} title="Nuevo reto">
        <Input label="Nombre (opcional)" value={name} onChangeText={setName} />
        <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>{TIPOS.map(([k, l]) => <Chip key={k} label={l} on={type === k} onPress={() => setType(k)} />)}</View>
        <View style={{ flexDirection: 'row', gap: 8 }}>{[['semana', 'Semanal'], ['mes', 'Mensual']].map(([k, l]) => <Chip key={k} label={l} on={per === k} onPress={() => setPer(k)} />)}</View>
        <Input label="Meta" value={goal} onChangeText={setGoal} keyboardType="numeric" />
        <Btn label="Crear reto" onPress={add} />
      </Sheet>
    </View>
  );
}
