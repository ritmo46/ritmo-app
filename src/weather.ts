import { useEffect, useState } from 'react';

export type Wx = { temp: number; hum: number; wind: number; code: number; feels?: number; at: number };
export const wxLabel = (c: number) => (c === 0 ? 'Despejado' : c === 1 ? 'Poco nuboso' : c === 2 ? 'Parcialmente nublado' : c === 3 ? 'Nublado' : c === 45 || c === 48 ? 'Niebla' : c >= 51 && c <= 67 ? 'Lluvia' : c >= 71 && c <= 77 ? 'Nieve' : c >= 80 && c <= 82 ? 'Chubascos' : c >= 95 ? 'Tormenta' : 'Variable');
export const wxIcon = (c: number) => (c <= 1 ? '☀️' : c <= 3 || c === 45 ? '⛅' : c >= 71 && c <= 77 ? '❄️' : '🌧️');

// Tiempo actual real (Open-Meteo) en unas coordenadas. Devuelve null si no hay conexión.
export async function fetchWx(lat: number, lon: number): Promise<Wx | null> {
  try {
    const j = await (await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,wind_speed_10m&timezone=auto`)).json();
    const c = j.current; if (!c) return null;
    return { temp: c.temperature_2m, hum: c.relative_humidity_2m, wind: c.wind_speed_10m, code: c.weather_code, feels: c.apparent_temperature, at: Date.now() };
  } catch { return null; }
}
// Busca las coordenadas de una ciudad escrita por el usuario (Open-Meteo, sin clave).
export async function geocode(city: string): Promise<{ latitude: number; longitude: number } | null> {
  try {
    const j = await (await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=es`)).json();
    const r = j.results?.[0]; return r ? { latitude: r.latitude, longitude: r.longitude } : null;
  } catch { return null; }
}
// Ubicación aproximada por IP (sirve cuando no hay GPS ni permiso). Sin clave.
export async function ipLocate(): Promise<{ latitude: number; longitude: number; name?: string } | null> {
  const tries: (() => Promise<any>)[] = [
    async () => { const j = await (await fetch('https://ipapi.co/json/')).json(); return j.latitude ? { latitude: +j.latitude, longitude: +j.longitude, name: j.city } : null; },
    async () => { const j = await (await fetch('https://get.geojs.io/v1/ip/geo.json')).json(); return j.latitude ? { latitude: +j.latitude, longitude: +j.longitude, name: j.city } : null; },
  ];
  for (const f of tries) { try { const r = await f(); if (r) return r; } catch {} }
  return null;
}
// Nombre del sitio donde estás (BigDataCloud, sin clave).
export async function placeName(lat: number, lon: number): Promise<string> {
  try {
    const j = await (await fetch(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=es`)).json();
    return j.city || j.locality || j.principalSubdivision || '';
  } catch { return ''; }
}
// Tiempo del sitio donde está el móvil: GPS; si no hay, ubicación por IP; si tampoco, la ciudad del perfil.
// Se actualiza cada 10 minutos.
export function useWeather(pos: { latitude: number; longitude: number } | null, city = '') {
  const [wx, setWx] = useState<Wx | null>(null);
  const [status, setStatus] = useState<'none' | 'loading' | 'ok' | 'error'>('none');
  const [cityPos, setCityPos] = useState<{ latitude: number; longitude: number } | null>(null);
  const [ip, setIp] = useState<{ latitude: number; longitude: number; name?: string } | null>(null);
  const [ipDone, setIpDone] = useState(false);
  const [place, setPlace] = useState('');
  useEffect(() => { if (pos || ipDone) return; let off = false; ipLocate().then((p) => { if (!off) { setIp(p); setIpDone(true); } }); return () => { off = true; }; }, [!!pos, ipDone]);
  useEffect(() => { if (pos || !ipDone || ip || !city.trim()) { setCityPos(null); return; } let off = false; geocode(city.trim()).then((p) => { if (!off) { setCityPos(p); if (!p) setStatus('error'); } }); return () => { off = true; }; }, [!!pos, ipDone, !!ip, city]);
  const p = pos || ip || cityPos;
  const la = p ? Math.round(p.latitude * 50) / 50 : null, lo = p ? Math.round(p.longitude * 50) / 50 : null;
  useEffect(() => {
    if (la === null || lo === null) return;
    let off = false; setStatus((x) => (x === 'ok' ? x : 'loading'));
    const go = () => fetchWx(la, lo).then((w) => { if (off) return; if (w) { setWx(w); setStatus('ok'); } else setStatus((x) => (x === 'ok' ? x : 'error')); });
    go(); const id = setInterval(go, 10 * 60 * 1000);
    return () => { off = true; clearInterval(id); };
  }, [la, lo]);
  useEffect(() => {
    if (la === null || lo === null) { setPlace(''); return; }
    let off = false; placeName(la, lo).then((n) => { if (!off) setPlace(n || (!pos && ip?.name) || (!pos && !ip ? city : '') || ''); });
    return () => { off = true; };
  }, [la, lo]);
  return { wx, status, byCity: !pos && !ip && !!cityPos, place, approx: !pos && !!ip };
}
