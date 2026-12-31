import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Icon } from '../icons';
import { useApp } from '../theme';
import { Bar, Btn, Card, Chip, Circle, H, Hdr, Input, Screen, Sheet, Txt, ff, PageHero } from '../ui';


export default function Zapatillas({ navigation }: any) {
  const { t, s, set } = useApp();
  const all: any[] = s.shoes || []; const z = all.filter((x) => !x.retired); const retired = all.length - z.length;
  const setZ = (list: any[]) => set({ shoes: [...list, ...all.filter((x) => x.retired)] }); const [open, setOpen] = useState(false); const [n, setN] = useState(''); const [surf, setSurf] = useState('Asfalto'); const [life, setLife] = useState('700'); const [ed, setEd] = useState<any>(null); const [eLife, setELife] = useState(''); const [eKm, setEKm] = useState('');
  const num = (v: string) => parseFloat(v.replace(',', '.')); const [k0, setK0] = useState('');
  return (
    <View style={{ flex: 1 }}>
      <Screen>
        <Hdr nav={navigation} title="Zapatillas" center right={<Pressable onPress={() => setOpen(true)} style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: t.accent, alignItems: 'center', justifyContent: 'center' }}><Text style={{ color: t.onAccent, fontSize: 24 }}>+</Text></Pressable>} />
        <PageHero label="Tus zapatillas" big={String(Math.round(z.reduce((a: number, x: any) => a + (x.km || 0), 0) * 10) / 10).replace('.', ',')} unit="km" sub={`${z.length} en uso${retired ? ` · ${retired} retiradas` : ''}`} pic="shoe" />
        <Txt muted size={14}>Cada carrera suma kilómetros a las zapatillas elegidas. Te avisamos al llegar al 80 % de su vida útil.</Txt>
        {z.length === 0 ? <Card style={{ gap: 10, alignItems: 'center', paddingVertical: 24 }}><Text style={{ color: t.text, fontSize: 18, ...H }}>Añade tus zapatillas</Text><Txt muted size={13} style={{ textAlign: 'center' }}>Cada carrera sumará sus kilómetros a las zapatillas que uses por defecto.</Txt><Btn label="Añadir zapatillas" onPress={() => setOpen(true)} /></Card> : null}
        {z.map((x: any) => { const w = (x.km / x.life) * 100; const hi = w >= 80; return (
          <Card key={x.id} style={{ gap: 10, borderColor: hi ? t.accent : t.border }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <View style={{ width: 52, height: 52, borderRadius: 12, backgroundColor: t.dark ? '#000' : '#E5E5E5', alignItems: 'center', justifyContent: 'center' }}><Icon name="run" size={26} color={hi ? t.accent : t.text} /></View>
              <View style={{ flex: 1 }}><Txt bold size={16}>{x.n}</Txt><Txt muted size={13}>{x.surface} · {s.uploads.filter((u: any) => u.shoe === x.id).length} salidas</Txt></View>
              {x.def ? <View style={{ backgroundColor: t.dark ? '#F5F5F5' : '#0A0A0A', borderRadius: 12, paddingHorizontal: 10, height: 24, justifyContent: 'center' }}><Text style={{ color: t.dark ? '#0A0A0A' : '#fff', fontSize: 11, fontFamily: ff('700') }}>Por defecto</Text></View> : <Chip label="Usar" onPress={() => setZ(z.map((q: any) => ({ ...q, def: q.id === x.id })))} />}
            </View>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' }}><Text style={{ color: t.text, fontSize: 28, ...H }}>{Math.round(x.km * 10) / 10} km</Text><Pressable onPress={() => { setEd(x); setELife(String(x.life)); setEKm(String(Math.round(x.km * 10) / 10)); }}><Txt muted size={13} style={{ textDecorationLine: 'underline' }}>de {x.life} km · {Math.round(w)} % · cambiar</Txt></Pressable></View>
            <Bar pct={w} h={9} color={hi ? t.accent : t.dark ? '#F5F5F5' : '#0A0A0A'} />
            {hi ? <View style={{ backgroundColor: t.accentSoft, borderRadius: 10, padding: 10 }}><Text style={{ color: t.accentText, fontSize: 13, fontFamily: ff('600') }}>Quedan {Math.max(0, Math.round(x.life - x.km))} km: cámbialas pronto</Text></View> : null}
            {!x.def ? <Pressable onPress={() => set({ shoes: all.map((q) => ({ ...q, def: q.id === x.id })) })}><Txt size={13} color={t.accentText} bold>Usar por defecto en nuevas carreras</Txt></Pressable> : null}
            <Pressable onPress={() => set({ shoes: all.map((q) => (q.id === x.id ? { ...q, retired: true, def: false } : q)).map((q, i, a) => (!a.some((r) => r.def && !r.retired) && !q.retired && q === a.find((r) => !r.retired) ? { ...q, def: true } : q)) })}><Txt muted size={12} style={{ textDecorationLine: 'underline' }}>Retirar zapatillas</Txt></Pressable>
          </Card>); })}
        <Card style={{ flexDirection: 'row', justifyContent: 'space-between' }}><Txt bold>Zapatillas retiradas</Txt><Txt muted>{retired}</Txt></Card>
      </Screen>
      <Sheet visible={open} onClose={() => setOpen(false)} title="Nuevas zapatillas">
        <Input label="Nombre" value={n} onChangeText={setN} autoCapitalize="words" />
        <View style={{ flexDirection: 'row', gap: 8 }}>{['Asfalto', 'Tierra', 'Pista'].map((s) => <Chip key={s} label={s} on={surf === s} onPress={() => setSurf(s)} />)}</View>
        <Input label="Km que ya llevan (opcional)" value={k0} onChangeText={setK0} keyboardType="decimal-pad" placeholder="0" />
        <Input label="Vida útil de las zapatillas (km)" value={life} onChangeText={setLife} keyboardType="decimal-pad" placeholder="Ej. 700" />
        <Btn label="Guardar" onPress={() => { setZ([...z, { id: 'z' + Date.now(), n: n || 'Zapatillas nuevas', km: Math.max(0, parseFloat(k0.replace(',', '.')) || 0), life: num(life) > 0 ? Math.min(5000, num(life)) : 700, surface: surf, def: z.length === 0, runs: 0 }]); setN(''); setK0(''); setLife('700'); setOpen(false); }} />
      </Sheet>
      <Sheet visible={!!ed} onClose={() => setEd(null)} title={ed?.n ?? ''}>
        <Input label="Vida útil (km)" value={eLife} onChangeText={setELife} keyboardType="decimal-pad" />
        <Input label="Km recorridos hasta ahora" value={eKm} onChangeText={setEKm} keyboardType="decimal-pad" />
        <Btn label="Guardar" onPress={() => { const l = num(eLife), k = num(eKm); set({ shoes: all.map((q) => (q.id === ed.id ? { ...q, life: l > 0 ? Math.min(5000, l) : q.life, km: k >= 0 ? k : q.km } : q)) }); setEd(null); }} />
      </Sheet>
    </View>
  );
}
