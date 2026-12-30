import React, { useEffect, useRef, useState } from 'react';
import { Linking, Pressable, Text, View } from 'react-native';
import * as Location from 'expo-location';
import { useApp } from '../theme';
import { Btn, Card, H, Input, Screen, Back, Txt, ff } from '../ui';

const digits = (v: string) => { let d = v.replace(/\D/g, ''); if (d.length === 9 && /^[6-9]/.test(d)) d = '34' + d; return d; };

export default function SOS({ navigation, route }: any) {
  const { t, s, set } = useApp();
  const sos = s.sos || { name: '', phone: '' };
  const [name, setName] = useState(sos.name); const [phone, setPhone] = useState(sos.phone);
  const [err, setErr] = useState('');
  const [st, setSt] = useState<'idle' | 'count' | 'locating' | 'ready'>('idle'); const [n, setN] = useState(5);
  const [url, setUrl] = useState(''); const [info, setInfo] = useState('');
  const timer = useRef<any>(null);
  const ok = digits(sos.phone).length >= 10;

  const guardar = () => {
    const d = digits(phone);
    if (d.length < 10) { setErr('Escribe el teléfono con prefijo, por ejemplo +34 600 123 456.'); return; }
    if (!name.trim()) { setErr('Pon el nombre de la persona.'); return; }
    setErr(''); set({ sos: { name: name.trim(), phone: '+' + d } });
  };
  const cancelar = () => { clearInterval(timer.current); setSt('idle'); setN(5); };
  const empezar = () => {
    setUrl(''); setInfo(''); setN(5); setSt('count');
    let k = 5; clearInterval(timer.current);
    timer.current = setInterval(() => { k -= 1; setN(k); if (k <= 0) { clearInterval(timer.current); enviar(); } }, 1000);
  };
  const enviar = async () => {
    setSt('locating');
    let msg = '🆘 ¡Ayuda! Me he caído.';
    let extra = '';
    try {
      const p = await Location.requestForegroundPermissionsAsync();
      if (p.status !== 'granted') throw new Error('perm');
      let l: Location.LocationObject | null = null;
      try { l = await Promise.race([Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.BestForNavigation }), new Promise<null>((r) => setTimeout(() => r(null), 8000))]); } catch {}
      if (!l) l = await Location.getLastKnownPositionAsync();
      if (!l) throw new Error('nopos');
      const { latitude: la, longitude: lo, accuracy } = l.coords;
      msg += ` Mi ubicación exacta: https://maps.google.com/?q=${la.toFixed(6)},${lo.toFixed(6)}`;
      extra = accuracy ? ` (precisión ±${Math.round(accuracy)} m)` : '';
      msg += extra;
      setInfo(`Ubicación encontrada${extra}.`);
    } catch {
      msg += ' No he podido obtener mi ubicación, llámame.';
      setInfo('No se pudo obtener la ubicación (permiso o GPS). El mensaje irá sin ella.');
    }
    msg += ` — ${s.fullName || s.name}, enviado desde la app Ritmo.`;
    const u = `https://wa.me/${digits(sos.phone)}?text=${encodeURIComponent(msg)}`;
    setUrl(u); setSt('ready');
    try { await Linking.openURL(u); } catch {}
  };
  useEffect(() => { if (route?.params?.auto && ok) empezar(); return () => clearInterval(timer.current); }, []);

  return (
    <Screen>
      <Back nav={navigation} title="SOS" />
      {st === 'count' ? (
        <Card style={{ gap: 14, alignItems: 'center', paddingVertical: 28 }}>
          <Text style={{ color: '#DC2626', fontSize: 72, ...H }}>{n}</Text>
          <Txt bold style={{ textAlign: 'center' }}>Enviando tu ubicación a {sos.name} por WhatsApp…</Txt>
          <Btn kind="ghost" label="Cancelar, estoy bien" onPress={cancelar} style={{ alignSelf: 'stretch', height: 56 }} />
        </Card>
      ) : st === 'locating' ? (
        <Card style={{ alignItems: 'center', paddingVertical: 28 }}><Txt bold>Buscando tu ubicación exacta…</Txt></Card>
      ) : st === 'ready' ? (
        <Card style={{ gap: 12 }}>
          <Txt bold>Mensaje listo para {sos.name}</Txt>
          {info ? <Txt muted size={13}>{info}</Txt> : null}
          <Btn label="Abrir WhatsApp y enviar" onPress={() => Linking.openURL(url)} style={{ height: 60, backgroundColor: '#16A34A' }} textColor="#fff" />
          <Txt muted size={12}>WhatsApp se abre con el mensaje escrito. Solo tienes que pulsar el botón de enviar, porque ninguna app puede enviarlo sola por ti.</Txt>
          <Btn kind="ghost" label="Cerrar" onPress={() => setSt('idle')} />
        </Card>
      ) : (
        <>
          {ok ? (
            <Pressable onPress={empezar} style={{ height: 130, borderRadius: 24, backgroundColor: '#DC2626', alignItems: 'center', justifyContent: 'center' }}>
              <Text style={{ color: '#fff', fontSize: 44, ...H }}>SOS</Text>
              <Text style={{ color: '#fff', fontSize: 14, fontFamily: ff('600') }}>Pulsa si te has caído</Text>
            </Pressable>
          ) : null}
          <Card style={{ gap: 12 }}>
            <Txt bold size={16}>Persona de emergencia</Txt>
            <Txt muted size={13}>Al pulsar SOS tendrás 5 segundos para cancelar. Después se abrirá WhatsApp con "Me he caído" y tu ubicación exacta para esta persona.</Txt>
            <Input label="Nombre" value={name} onChangeText={setName} placeholder="Ej. Mamá" />
            <Input label="Teléfono de WhatsApp (con prefijo)" value={phone} onChangeText={setPhone} placeholder="+34 600 123 456" keyboardType="phone-pad" />
            {err ? <Txt color="#DC2626" size={13}>{err}</Txt> : null}
            <Btn label={ok ? 'Guardar cambios' : 'Guardar contacto'} onPress={guardar} />
          </Card>
        </>
      )}
    </Screen>
  );
}
