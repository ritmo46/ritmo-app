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
// Tiempo de tu posición GPS; si no hay GPS, el de la ciudad de tu perfil. Se actualiza cada 10 minutos.
export function useWeather(pos: { latitude: number; longitude: number } | null, city = '') {
  const [wx, setWx] = useState<Wx | null>(null);
  const [status, setStatus] = useState<'none' | 'loading' | 'ok' | 'error'>('none');
  const [cityPos, setCityPos] = useState<{ latitude: number; longitude: number } | null>(null);
  useEffect(() => { if (pos || !city.trim()) { setCityPos(null); return; } let off = false; geocode(city.trim()).then((p) => { if (!off) { setCityPos(p); if (!p) setStatus('error'); } }); return () => { off = true; }; }, [!!pos, city]);
  const p = pos || cityPos;
  const la = p ? Math.round(p.latitude * 50) / 50 : null, lo = p ? Math.round(p.longitude * 50) / 50 : null;
  useEffect(() => {
    if (la === null || lo === null) return;
    let off = false; setStatus((x) => (x === 'ok' ? x : 'loading'));
    const go = () => fetchWx(la, lo).then((w) => { if (off) return; if (w) { setWx(w); setStatus('ok'); } else setStatus((x) => (x === 'ok' ? x : 'error')); });
    go(); const id = setInterval(go, 10 * 60 * 1000);
    return () => { off = true; clearInterval(id); };
  }, [la, lo]);
  return { wx, status, byCity: !pos && !!cityPos };
}
