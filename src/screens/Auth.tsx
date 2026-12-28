import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MapCard } from '../Avatar';
import { useApp } from '../theme';
import { Back, Btn, H, Input, Screen, Txt } from '../ui';

const emailOk = (e: string) => /^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(e.trim());
const enter = (nav: any) => nav.reset({ index: 0, routes: [{ name: 'Main' }] });

export function Welcome({ navigation }: any) {
  const { t } = useApp();
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: t.bg, padding: 24, justifyContent: 'space-between' }}>
      <View style={{ gap: 28, marginTop: 24 }}>
        <Text style={{ color: t.text, fontSize: 40, ...H }}>Ritmo</Text>
        <MapCard h={230} kind="run" avatarSize={72} />
        <View><Text style={{ color: t.text, fontSize: 34, ...H }}>Corre. Registra.</Text><Text style={{ color: t.accent, fontSize: 34, ...H }}>Mejora.</Text></View>
        <Txt muted>Tus carreras con GPS, retos con amigos y un avatar que recorre la ruta contigo.</Txt>
      </View>
      <View style={{ gap: 12 }}>
        <Btn label="Crear cuenta" onPress={() => navigation.navigate('Register')} />
        <Btn label="Iniciar sesión" kind="ghost" onPress={() => navigation.navigate('Login')} />
      </View>
    </SafeAreaView>
  );
}

export function Login({ navigation }: any) {
  const { set } = useApp();
  const [e, setE] = useState(''); const [p, setP] = useState(''); const [show, setShow] = useState(false);
  const [eE, setEE] = useState(''); const [pE, setPE] = useState(''); const [info, setInfo] = useState('');
  const go = () => { set({ loggedIn: true }); enter(navigation); };
  const submit = () => {
    const a = !e.trim() ? 'Escribe tu correo' : emailOk(e) ? '' : 'El correo no tiene un formato válido';
    const b = !p ? 'Escribe tu contraseña' : p.length < 6 ? 'Mínimo 6 caracteres' : '';
    setEE(a); setPE(b); if (!a && !b) go();
  };
  return (
    <Screen>
      <Back nav={navigation} title="Inicia sesión" />
      <Input label="Correo electrónico" value={e} onChangeText={(v) => { setE(v); setEE(''); }} keyboardType="email-address" placeholder="tu@correo.com" error={eE} />
      <Input label="Contraseña" value={p} onChangeText={(v) => { setP(v); setPE(''); }} secureTextEntry={!show} placeholder="Mínimo 6 caracteres" error={pE} />
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        <Pressable onPress={() => setShow(!show)}><Txt muted size={13}>{show ? 'Ocultar' : 'Mostrar'} contraseña</Txt></Pressable>
        <Pressable onPress={() => { if (!emailOk(e)) setEE('Escribe tu correo para enviarte el enlace'); else setInfo('Te hemos enviado un enlace a ' + e.trim()); }}><Txt size={13} bold color="#FF4D5E">¿Olvidaste tu contraseña?</Txt></Pressable>
      </View>
      {info ? <Txt size={13} color="#22C55E">{info}</Txt> : null}
      <Btn label="Iniciar sesión" onPress={submit} />
      <Btn label="Continuar con Google" kind="ghost" onPress={go} />
      <Btn label="Continuar con Apple" kind="ghost" onPress={go} />
      <Pressable onPress={() => navigation.replace('Register')}><Txt muted size={14} style={{ textAlign: 'center' }}>¿No tienes cuenta? Crear cuenta</Txt></Pressable>
    </Screen>
  );
}

export function Register({ navigation }: any) {
  const { set } = useApp();
  const [n, setN] = useState(''); const [e, setE] = useState(''); const [p, setP] = useState(''); const [ok, setOk] = useState(false);
  const [err, setErr] = useState<any>({});
  const lv = !p ? 0 : Math.min(3, Math.max(1, (p.length >= 6 ? 1 : 0) + (p.length >= 10 ? 1 : 0) + (/\d/.test(p) && /[a-z]/i.test(p) ? 1 : 0) + (/[^a-z0-9]/i.test(p) ? 1 : 0)));
  const submit = () => {
    const x: any = {};
    if (n.trim().length < 2) x.n = 'Escribe tu nombre';
    if (!emailOk(e)) x.e = 'Correo no válido';
    if (p.length < 6) x.p = 'Mínimo 6 caracteres';
    if (!ok) x.t = 'Debes aceptar los términos';
    setErr(x); if (!Object.keys(x).length) { set({ loggedIn: true, name: n.trim().split(' ')[0], fullName: n.trim() }); navigation.reset({ index: 0, routes: [{ name: 'Main' }] }); }
  };
  return (
    <Screen>
      <Back nav={navigation} title="Crea tu cuenta" />
      <Input label="Nombre" value={n} onChangeText={setN} autoCapitalize="words" error={err.n} />
      <Input label="Correo electrónico" value={e} onChangeText={setE} keyboardType="email-address" error={err.e} />
      <Input label="Contraseña" value={p} onChangeText={setP} secureTextEntry error={err.p} />
      <View style={{ height: 6, borderRadius: 3, backgroundColor: '#3333', overflow: 'hidden' }}><View style={{ width: `${lv * 33.3}%`, height: 6, backgroundColor: ['#888', '#E5192B', '#F59E0B', '#22C55E'][lv] }} /></View>
      <Pressable onPress={() => setOk(!ok)} style={{ flexDirection: 'row', gap: 10, alignItems: 'center' }}>
        <View style={{ width: 24, height: 24, borderRadius: 7, borderWidth: 1.5, borderColor: ok ? '#E5192B' : '#777', backgroundColor: ok ? '#E5192B' : 'transparent', alignItems: 'center', justifyContent: 'center' }}>{ok ? <Text style={{ color: '#fff', fontWeight: '700' }}>✓</Text> : null}</View>
        <Txt size={13} muted>Acepto los Términos y la Política de privacidad</Txt>
      </Pressable>
      {err.t ? <Txt size={12} color="#FF6B78">{err.t}</Txt> : null}
      <Btn label="Crear cuenta" onPress={submit} />
    </Screen>
  );
}
