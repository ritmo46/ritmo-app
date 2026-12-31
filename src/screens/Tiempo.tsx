import React, { useCallback, useEffect, useState } from 'react';
import { View } from 'react-native';
import * as Location from 'expo-location';
import { useApp } from '../theme';
import { Back, Btn, Card, H, Hero, PageHero, Screen, Txt } from '../ui';
import { ipLocate, placeName } from '../weather';

const lab = (c: number) => (c === 0 ? 'Despejado' : c === 1 ? 'Poco nuboso' : c === 2 ? 'Parcialmente nublado' : c === 3 ? 'Nublado' : c === 45 || c === 48 ? 'Niebla' : c >= 51 && c <= 67 ? 'Lluvia' : c >= 71 && c <= 77 ? 'Nieve' : c >= 80 && c <= 82 ? 'Chubascos' : c >= 95 ? 'Tormenta' : 'Variable');
const ico = (c: number) => (c <= 1 ? '☀️' : c <= 3 || c === 45 ? '⛅' : c >= 71 && c <= 77 ? '❄️' : '🌧️');
const DOW = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];

export default function Tiempo({ navigation }: any) {
  const { t } = useApp();
  const [d, setD] = useState<any>(null); const [place, setPlace] = useState(''); const [msg, setMsg] = useState('Buscando tu ubicación…'); const [real, setReal] = useState(false);
  const load = useCallback(async () => {
    try {
      let la = 0, lo = 0, nm = '';
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== 'granted') throw new Error('perm');
        const pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
        la = pos.coords.latitude; lo = pos.coords.longitude;
      } catch {
        const ip = await ipLocate();
        if (!ip) { setMsg('No se pudo saber dónde estás. Activa la ubicación del móvil.'); return; }
        la = ip.latitude; lo = ip.longitude; nm = ip.name || '';
      }
      nm = (await placeName(la, lo)) || nm; setPlace(nm);
      const u = `https://api.open-meteo.com/v1/forecast?latitude=${la}&longitude=${lo}&current=temperature_2m,apparent_temperature,weather_code,wind_speed_10m,relative_humidity_2m&hourly=temperature_2m,weather_code,precipitation_probability&daily=weather_code,temperature_2m_max,temperature_2m_min,uv_index_max&timezone=auto&forecast_days=6`;
      const j = await (await fetch(u)).json();
      setD(j); setReal(true); setMsg('Datos reales · actualizado ' + new Date().toTimeString().slice(0, 5));
    } catch { setMsg('Sin conexión'); }
  }, []);
  useEffect(() => { load(); const id = setInterval(load, 15 * 60 * 1000); return () => clearInterval(id); }, [load]);
  const c = d?.current; const h = d?.hourly; const dd = d?.daily;
  let i0 = 0; if (h && c) { i0 = Math.max(0, h.time.findIndex((x: string) => x.slice(0, 13) === c.time.slice(0, 13))); }
  const rain = h ? Math.max(...h.precipitation_probability.slice(i0, i0 + 12)) : 0;
  const ok = c && c.weather_code < 51 && rain < 40 && c.temperature_2m >= 2 && c.temperature_2m <= 26;
  return (
    <Screen>
      <Back nav={navigation} title="Tiempo" />
      {!d ? <Card style={{ gap: 10 }}><Txt>{msg}</Txt><Btn label="Reintentar" onPress={load} /></Card> : (
        <>
          <PageHero label={'📍 ' + (place || d.timezone)} big={Math.round(c.temperature_2m) + '°'} sub={lab(c.weather_code) + ' · sensación ' + Math.round(c.apparent_temperature) + '°'} emoji={ico(c.weather_code)} />
          <Txt muted size={12}>{real ? '● ' : ''}{msg}</Txt>
          <Card style={{ backgroundColor: t.accentSoft }}><Txt bold>{ok ? 'Buen momento para correr' : 'Mejor esperar un poco'}</Txt><Txt color={t.accentText} size={13}>{lab(c.weather_code)}, {Math.round(c.temperature_2m)}° y viento de {Math.round(c.wind_speed_10m)} km/h{rain >= 40 ? ` · lluvia ${rain}%` : ''}</Txt></Card>
          <Card><View style={{ flexDirection: 'row' }}>{[0, 1, 2, 3, 4, 5].map((k) => <View key={k} style={{ flex: 1, alignItems: 'center', gap: 4 }}><Txt muted size={12}>{k ? h.time[i0 + k].slice(11, 13) + ':00' : 'Ahora'}</Txt><Txt>{ico(h.weather_code[i0 + k])}</Txt><Txt bold>{Math.round(h.temperature_2m[i0 + k])}°</Txt></View>)}</View></Card>
          <View style={{ flexDirection: 'row', gap: 10 }}>{[['Viento', Math.round(c.wind_speed_10m) + ' km/h'], ['Humedad', c.relative_humidity_2m + '%'], ['Lluvia', rain + '%'], ['UV', String(Math.round(dd.uv_index_max[0]))]].map(([l, v]) => <Card key={l} style={{ flex: 1, padding: 10 }}><Txt muted size={12}>{l}</Txt><Txt bold size={14}>{v}</Txt></Card>)}</View>
          <Card>{dd.time.slice(0, 5).map((day: string, k: number) => <View key={day} style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8 }}><Txt bold>{k ? DOW[new Date(day + 'T12:00:00').getDay()] : 'Hoy'}</Txt><Txt>{ico(dd.weather_code[k])}</Txt><Txt muted>{Math.round(dd.temperature_2m_min[k])}° / {Math.round(dd.temperature_2m_max[k])}°</Txt></View>)}</Card>
        </>
      )}
    </Screen>
  );
}
