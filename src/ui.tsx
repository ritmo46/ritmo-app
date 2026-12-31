import { FREE_FOR_ALL } from './config';
import React from 'react';
import { Pressable, ScrollView, StyleProp, Text, TextInput, TextInputProps, View, ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Icon } from './icons';
import Svg, { Circle as SvgCircle, Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { mix, useApp } from './theme';
import { Pic } from './Pic';

export const H = { fontFamily: 'SpaceGrotesk_700Bold' } as const;
export const ff = (w?: string) => (w === '700' ? 'Inter_700Bold' : w === '600' ? 'Inter_600SemiBold' : 'Inter_400Regular');

export function Screen({ children, scroll = true, pad = 20 }: { children: React.ReactNode; scroll?: boolean; pad?: number }) {
  const { t } = useApp();
  const inner = { padding: pad, gap: 14, paddingBottom: 32 };
  return (
    <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: t.bg }}>
      {scroll ? <ScrollView contentContainerStyle={inner} keyboardShouldPersistTaps="handled">{children}</ScrollView> : <View style={[{ flex: 1 }, inner]}>{children}</View>}
    </SafeAreaView>
  );
}
export function Title({ children, right, after }: { children: React.ReactNode; right?: React.ReactNode; after?: React.ReactNode }) {
  const { t } = useApp();
  return <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}><View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}><Text style={{ color: t.text, fontSize: 28, ...H }}>{children}</Text>{after}</View>{right}</View>;
}
export function Card({ children, style, onPress }: { children: React.ReactNode; style?: StyleProp<ViewStyle>; onPress?: () => void }) {
  const { t } = useApp();
  const st: StyleProp<ViewStyle> = [{ backgroundColor: t.card, borderColor: t.border, borderWidth: 1, borderRadius: 20, padding: 16 }, style];
  return onPress ? <Pressable onPress={onPress} style={st}>{children}</Pressable> : <View style={st}>{children}</View>;
}
export function Txt({ children, muted, size = 15, bold, color, style }: { children: React.ReactNode; muted?: boolean; size?: number; bold?: boolean; color?: string; style?: any }) {
  const { t } = useApp();
  return <Text style={[{ color: color ?? (muted ? t.muted : t.text), fontSize: size, fontFamily: ff(bold ? '700' : '400') }, style]}>{children}</Text>;
}
export function Btn({ label, onPress, kind = 'primary', style, disabled, textColor }: { textColor?: string; label: string; onPress?: () => void; kind?: 'primary' | 'ghost'; style?: StyleProp<ViewStyle>; disabled?: boolean }) {
  const { t } = useApp();
  const p = kind === 'primary';
  return (
    <Pressable onPress={onPress} disabled={disabled} style={[{ height: 54, borderRadius: 27, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 22, opacity: disabled ? 0.5 : 1, backgroundColor: p ? t.accent : 'transparent', borderWidth: p ? 0 : 1, borderColor: t.border }, style]}>
      <Text style={{ color: textColor ?? (p ? t.onAccent : t.text), fontSize: 16, fontFamily: ff('700') }}>{label}</Text>
    </Pressable>
  );
}
export function Chip({ label, on, onPress }: { label: string; on?: boolean; onPress?: () => void }) {
  const { t } = useApp();
  return <Pressable onPress={onPress} style={{ height: 36, paddingHorizontal: 14, borderRadius: 18, justifyContent: 'center', backgroundColor: on ? (t.dark ? '#F5F5F5' : '#0A0A0A') : t.card, borderWidth: 1, borderColor: t.border }}><Text style={{ color: on ? (t.dark ? '#0A0A0A' : '#FFF') : t.text, fontSize: 13, fontWeight: '600' }}>{label}</Text></Pressable>;
}
export function Segmented<T extends string>({ options, value, onChange }: { options: [T, string][]; value: T; onChange: (v: T) => void }) {
  return <View style={{ flexDirection: 'row', gap: 8 }}>{options.map(([k, l]) => <Chip key={k} label={l} on={value === k} onPress={() => onChange(k)} />)}</View>;
}
export function Input(p: TextInputProps & { label: string; error?: string }) {
  const { t } = useApp();
  return (
    <View style={{ gap: 6 }}>
      <Text style={{ color: t.muted, fontSize: 13 }}>{p.label}</Text>
      <TextInput placeholderTextColor={t.muted} autoCapitalize="none" {...p} style={{ height: 52, borderRadius: 14, borderWidth: 1, borderColor: p.error ? '#FF6B78' : t.border, backgroundColor: t.input, color: t.text, paddingHorizontal: 16, fontSize: 16 }} />
      {p.error ? <Text style={{ color: '#FF6B78', fontSize: 12 }}>{p.error}</Text> : null}
    </View>
  );
}
export function Row({ title, sub, right, onPress, last, pic }: { title: string; sub?: string; right?: React.ReactNode; onPress?: () => void; last?: boolean; pic?: string }) {
  const { t } = useApp();
  return (
    <Pressable onPress={onPress} style={{ minHeight: 58, flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 8, borderBottomWidth: last ? 0 : 1, borderBottomColor: t.border }}>
      {pic ? <View style={{ width: 42, height: 42, borderRadius: 21, backgroundColor: t.accentSoft, alignItems: 'center', justifyContent: 'center' }}><Pic name={pic} size={26} /></View> : null}
      <View style={{ flex: 1 }}><Text style={{ color: t.text, fontSize: 15, fontWeight: '600' }}>{title}</Text>{sub ? <Text style={{ color: t.muted, fontSize: 13 }}>{sub}</Text> : null}</View>
      {right}
    </Pressable>
  );
}
export function Switch({ on, onChange }: { on: boolean; onChange: (v: boolean) => void }) {
  const { t } = useApp();
  return <Pressable onPress={() => onChange(!on)} style={{ width: 52, height: 32, borderRadius: 16, backgroundColor: on ? t.accent : t.border, justifyContent: 'center' }}><View style={{ width: 26, height: 26, borderRadius: 13, backgroundColor: '#FFF', position: 'absolute', left: on ? 23 : 3 }} /></Pressable>;
}
export function Stat({ label, value }: { label: string; value: string }) {
  const { t } = useApp();
  return <View style={{ flex: 1 }}><Text style={{ color: t.muted, fontSize: 12 }}>{label}</Text><Text style={{ color: t.text, fontSize: 22, ...H }}>{value}</Text></View>;
}
export function Back({ nav, title }: { nav: any; title: string }) {
  const { t } = useApp();
  return <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}><Pressable onPress={() => nav.goBack()} style={{ width: 44, height: 44, borderRadius: 22, borderWidth: 1, borderColor: t.border, backgroundColor: t.card, alignItems: 'center', justifyContent: 'center' }}><Icon name="back" size={22} color={t.text} sw={2} /></Pressable><Text style={{ color: t.text, fontSize: 24, ...H }}>{title}</Text></View>;
}
export function Sheet({ visible, onClose, title, children }: { visible: boolean; onClose: () => void; title: string; children: React.ReactNode }) {
  const { t } = useApp();
  if (!visible) return null;
  return (
    <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,.55)', justifyContent: 'flex-end', zIndex: 20 }}>
      <Pressable style={{ flex: 1 }} onPress={onClose} />
      <View style={{ backgroundColor: t.card, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20, gap: 12, paddingBottom: 34 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}><Text style={{ color: t.text, fontSize: 22, ...H }}>{title}</Text><Pressable onPress={onClose}><Text style={{ color: t.muted, fontSize: 26 }}>×</Text></Pressable></View>
        {children}
      </View>
    </View>
  );
}

// ---- piezas del prototipo
export function SegTabs<T extends string>({ options, value, onChange }: { options: [T, string][]; value: T; onChange: (v: T) => void }) {
  const { t } = useApp();
  return (
    <View style={{ flexDirection: 'row', backgroundColor: t.card, borderRadius: 22, padding: 4, borderWidth: 1, borderColor: t.border }}>
      {options.map(([k, l]) => <Pressable key={k} onPress={() => onChange(k)} style={{ flex: 1, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center', backgroundColor: value === k ? (t.dark ? '#F5F5F5' : '#0A0A0A') : 'transparent' }}><Text style={{ fontFamily: ff('600'), fontSize: 14, color: value === k ? (t.dark ? '#0A0A0A' : '#FFF') : t.muted }}>{l}</Text></Pressable>)}
    </View>
  );
}
export function Bar({ pct, color, h = 8, bg }: { pct: number; color?: string; h?: number; bg?: string }) {
  const { t } = useApp();
  return <View style={{ height: h, borderRadius: h / 2, backgroundColor: bg ?? t.border, overflow: 'hidden' }}><View style={{ width: `${Math.max(0, Math.min(100, pct))}%`, height: h, backgroundColor: color ?? t.accent }} /></View>;
}
export function PlusChip() {
  if (FREE_FOR_ALL) return null;
  return <View style={{ backgroundColor: '#E5192B', borderRadius: 10, paddingHorizontal: 8, height: 20, justifyContent: 'center' }}><Text style={{ color: '#fff', fontSize: 11, fontFamily: ff('700') }}>PLUS</Text></View>;
}
export function Circle({ children, onPress, size = 44 }: { children: React.ReactNode; onPress?: () => void; size?: number }) {
  const { t } = useApp();
  return <Pressable onPress={onPress} style={{ width: size, height: size, borderRadius: size / 2, borderWidth: 1, borderColor: t.border, backgroundColor: t.card, alignItems: 'center', justifyContent: 'center' }}>{children}</Pressable>;
}
export function Hdr({ nav, title, right, center }: { nav: any; title: string; right?: React.ReactNode; center?: boolean }) {
  const { t } = useApp();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
      <Circle onPress={() => nav.goBack()}><Icon name="back" size={22} color={t.text} sw={2} /></Circle>
      <Text style={{ flex: 1, textAlign: center ? 'center' : 'left', color: t.text, fontSize: 20, ...H }}>{title}</Text>
      <View style={{ minWidth: 44, alignItems: 'flex-end' }}>{right}</View>
    </View>
  );
}
export function Label({ children }: { children: React.ReactNode }) {
  const { t } = useApp();
  return <Text style={{ color: t.muted, fontSize: 12, letterSpacing: 1, fontFamily: ff('600'), textTransform: 'uppercase' }}>{children}</Text>;
}
export function Section({ children }: { children: React.ReactNode }) {
  const { t } = useApp();
  return <Text style={{ color: t.text, fontSize: 18, ...H }}>{children}</Text>;
}

// Tarjeta con degradado del color de acento (cabeceras de pantallas).
export function Hero({ children, style, dark }: { children: React.ReactNode; style?: StyleProp<ViewStyle>; dark?: boolean }) {
  const { t } = useApp();
  const id = 'hero' + React.useId().replace(/[^a-zA-Z0-9]/g, '');
  return (
    <View style={[{ borderRadius: 26, overflow: 'hidden', padding: 20, gap: 14 }, style]}>
      <Svg width="100%" height="100%" preserveAspectRatio="none" style={{ position: 'absolute', left: 0, top: 0, right: 0, bottom: 0 }}>
        <Defs><LinearGradient id={id} x1="0" y1="0" x2="1" y2="1"><Stop offset="0" stopColor={dark ? '#2A2A33' : t.accent} /><Stop offset="1" stopColor={dark ? '#0C0C10' : mix(t.accent, '#000000', 0.5)} /></LinearGradient></Defs>
        <Rect width="100%" height="100%" fill={`url(#${id})`} />
        <SvgCircle cx="92%" cy="4%" r="100" fill={dark ? t.accent : '#FFFFFF'} fillOpacity={dark ? 0.22 : 0.1} />
        <SvgCircle cx="72%" cy="115%" r="120" fill={dark ? t.accent : '#000000'} fillOpacity={dark ? 0.12 : 0.14} />
      </Svg>
      {children}
    </View>
  );
}

// Cabecera con degradado para las pantallas interiores: etiqueta, número grande, texto y tarjetitas.
export function PageHero({ label, big, unit, sub, pic, stats, action, children, dark }: { label: string; big?: string; unit?: string; sub?: string; pic?: string; stats?: [string, string][]; action?: { label: string; onPress: () => void }; children?: React.ReactNode; dark?: boolean }) {
  const { t } = useApp(); const fg = dark ? '#FFFFFF' : t.onAccent;
  return (
    <Hero dark={dark}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
        <View style={{ flex: 1, gap: 2 }}>
          <Text style={{ color: fg, opacity: 0.85, fontSize: 12, letterSpacing: 0.8, fontFamily: ff('600') }}>{label.toUpperCase()}</Text>
          {big ? <Text style={{ color: fg, fontSize: 44, lineHeight: 50, ...H }}>{big}{unit ? <Text style={{ fontSize: 18, opacity: 0.85 }}> {unit}</Text> : null}</Text> : null}
          {sub ? <Text style={{ color: fg, opacity: 0.9, fontSize: 13 }}>{sub}</Text> : null}
        </View>
        {pic ? <View style={{ width: 92, height: 92, borderRadius: 46, backgroundColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center' }}><Pic name={pic} size={58} c={fg} d={dark ? '#1A1A20' : mix(t.accent, '#000000', 0.25)} /></View> : null}
      </View>
      {stats ? <View style={{ flexDirection: 'row', gap: 8 }}>{stats.map(([l, v]) => <View key={l} style={{ flex: 1, backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 14, paddingVertical: 10, paddingHorizontal: 10, gap: 2 }}><Text style={{ color: fg, opacity: 0.85, fontSize: 11, fontFamily: ff('600') }}>{l}</Text><Text style={{ color: fg, fontSize: 18, ...H }}>{v}</Text></View>)}</View> : null}
      {children}
      {action ? <Pressable onPress={action.onPress} style={{ height: 46, borderRadius: 23, backgroundColor: fg, alignItems: 'center', justifyContent: 'center' }}><Text style={{ color: dark ? '#0A0A0A' : t.accent, fontSize: 15, fontFamily: ff('700') }}>{action.label}</Text></Pressable> : null}
    </Hero>
  );
}
