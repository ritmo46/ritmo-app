import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { FREE_FOR_ALL } from './config';

export const ACCENTS = [
  { name: 'Rojo', c: '#E5192B' }, { name: 'Rosa', c: '#DB2777' }, { name: 'Verde', c: '#16A34A' }, { name: 'Azul', c: '#2563EB' },
  { name: 'Naranja', c: '#EA580C' }, { name: 'Gris', c: '#6B7280' }, { name: 'Amarillo', c: '#FACC15', dark: true }, { name: 'Morado', c: '#7C3AED' },
];

export type Settings = { dark: boolean; accent: number; plus: boolean; voice: boolean; gender: 'f' | 'm'; units: 'km' | 'mi'; loggedIn: boolean; name: string; skin: string; cap: string; shirt: string; priv: { profile: boolean; hide: boolean; rank: boolean }; clubs: string[]; devices: string[]; offline: string[]; photo: string | null; runPhotos: Record<string, string[]>; uploads: any[]; fullName: string; city: string; shoes: any[]; routes: any[]; goals: any[]; motoColor: string; helmet: string; avatarKind: 'run' | 'bike' | 'moto'; sos: { name: string; phone: string }; hair: string; hairColor: string; beard: string; glasses: boolean; head: string; avStyle: string };
export const DEFAULTS: Settings = { dark: true, accent: 0, plus: false, voice: true, gender: 'f', units: 'km', loggedIn: false, name: 'Corredor', skin: '#E6B08C', cap: '#E5192B', shirt: '#F5F5F5', priv: { profile: false, hide: true, rank: true }, clubs: [], devices: [], offline: [], photo: null, runPhotos: {}, uploads: [], fullName: '', city: '', shoes: [], routes: [], goals: [], motoColor: '#0A0A0A', helmet: '#E5192B', avatarKind: 'run', sos: { name: '', phone: '' }, hair: 'corto', hairColor: '#2B1B12', beard: 'no', glasses: false, head: 'gorra', avStyle: 'original' };

export function mix(a: string, b: string, t: number) {
  const p = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const x = p(a), y = p(b);
  return '#' + x.map((v, i) => Math.round(v * (1 - t) + y[i] * t).toString(16).padStart(2, '0')).join('');
}

function palette(s: Settings) {
  const ac = ACCENTS[s.accent];
  const d = s.dark;
  return {
    dark: d,
    bg: d ? '#0A0A0A' : '#FFFFFF', card: d ? '#161616' : '#F6F6F6', input: d ? '#1F1F1F' : '#F0F0F0',
    border: d ? '#262626' : '#EAEAEA', text: d ? '#F5F5F5' : '#0A0A0A', muted: d ? '#A3A3A3' : '#5E5E5E',
    accent: ac.c, onAccent: ac.dark ? '#0A0A0A' : '#FFFFFF', accentSoft: mix(ac.c, d ? '#0A0A0A' : '#FFFFFF', d ? 0.82 : 0.88),
    accentText: d ? mix(ac.c, '#FFFFFF', 0.4) : mix(ac.c, '#000000', 0.2), good: '#22C55E',
  };
}
export type Palette = ReturnType<typeof palette>;

type Ctx = { s: Settings; set: (p: Partial<Settings>) => void; t: Palette };
const C = createContext<Ctx>(null as any);
export const useApp = () => useContext(C);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [s, setS] = useState<Settings>(DEFAULTS);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    AsyncStorage.getItem('ritmo-settings').then((v) => { if (v) { const o = JSON.parse(v); if (o.v !== 2) { o.clubs = []; o.devices = []; o.offline = []; o.v = 2; } setS({ ...DEFAULTS, ...o }); } }).finally(() => setReady(true));
  }, []);
  const set = (p: Partial<Settings>) => setS((o) => { const n = { ...o, ...p }; AsyncStorage.setItem('ritmo-settings', JSON.stringify(n)).catch(() => {}); return n; });
  const t = useMemo(() => palette(s), [s]);
  if (!ready) return null;
  const sv = FREE_FOR_ALL ? { ...s, plus: true } : s;
  return <C.Provider value={{ s: sv, set, t }}>{children}</C.Provider>;
}
