import React, { useEffect, useState } from 'react';
import { View } from 'react-native';
import { createAccount, lastSaved, loadBackup, saveBackup, savedEmail, signIn, signOut } from '../cloud';
import { useApp } from '../theme';
import { Back, Btn, Card, Input, Screen, Txt } from '../ui';

const fecha = (v: number | string) => { const d = new Date(v); return `${d.toLocaleDateString('es-ES')} ${d.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })}`; };

export default function Copia({ navigation }: any) {
  const { s, set } = useApp();
  const [email, setEmail] = useState(''); const [pw, setPw] = useState(''); const [mine, setMine] = useState('');
  const [msg, setMsg] = useState(''); const [bad, setBad] = useState(false); const [busy, setBusy] = useState(false);
  const [last, setLast] = useState(0); const [ask, setAsk] = useState(false); const [mode, setMode] = useState<'nueva' | 'entrar'>('nueva');
  useEffect(() => { savedEmail().then(setMine); lastSaved().then(setLast); }, []);

  const run = async (f: () => Promise<string | void>) => {
    setBusy(true); setMsg(''); setBad(false);
    try { const m = await f(); if (m) setMsg(m); } catch (e: any) { setBad(true); setMsg(e?.message || 'No se pudo completar.'); }
    setBusy(false);
  };
  const okForm = () => { if (!/^\S+@\S+\.\S+$/.test(email.trim())) throw new Error('Escribe un email válido.'); if (pw.length < 6) throw new Error('La contraseña debe tener al menos 6 caracteres.'); };

  const crear = () => run(async () => { okForm(); await createAccount(email, pw); await saveBackup(s); setMine(email.trim()); setLast(Date.now()); setPw(''); return 'Cuenta creada y copia guardada.'; });
  const entrar = () => run(async () => {
    okForm(); await signIn(email, pw); setMine(email.trim()); setPw('');
    const b = await loadBackup();
    if (!b) return 'Has entrado, pero esta cuenta aún no tiene copia guardada.';
    set({ ...b.data }); setLast(Date.now());
    return `Copia del ${fecha(b.updated_at)} restaurada.`;
  });
  const guardar = () => run(async () => { await saveBackup(s); setLast(Date.now()); return 'Copia guardada.'; });
  const restaurar = () => run(async () => {
    setAsk(false); const b = await loadBackup();
    if (!b) return 'Todavía no hay ninguna copia guardada.';
    set({ ...b.data }); return `Copia del ${fecha(b.updated_at)} restaurada.`;
  });
  const salir = () => run(async () => { await signOut(); setMine(''); return 'Sesión cerrada en este dispositivo.'; });

  return (
    <Screen>
      <Back nav={navigation} title="Copia de seguridad" />
      {mine ? (
        <Card style={{ gap: 12 }}>
          <Txt bold>Cuenta: {mine}</Txt>
          <Txt muted size={13}>{last ? `Última copia: ${fecha(last)}` : 'Aún no hay copia en este dispositivo.'}. Se guarda sola cuando terminas una actividad.</Txt>
          <Btn label={busy ? 'Guardando…' : 'Guardar copia ahora'} disabled={busy} onPress={guardar} />
          {ask ? (
            <View style={{ gap: 8 }}>
              <Txt size={13} color="#DC2626">Esto reemplaza tus datos de este dispositivo por los de la copia.</Txt>
              <Btn label="Sí, restaurar" disabled={busy} onPress={restaurar} />
              <Btn kind="ghost" label="Cancelar" onPress={() => setAsk(false)} />
            </View>
          ) : <Btn kind="ghost" label="Restaurar la copia" disabled={busy} onPress={() => setAsk(true)} />}
          <Btn kind="ghost" label="Cerrar sesión en este dispositivo" disabled={busy} onPress={salir} />
        </Card>
      ) : (
        <Card style={{ gap: 12 }}>
          <Txt bold size={16}>Guarda tus carreras en la nube</Txt>
          <Txt muted size={13}>Con un email y una contraseña podrás recuperar tus carreras, rutas y clubes si cambias de móvil o borras los datos. Las fotos se quedan en tu dispositivo.</Txt>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <Btn kind={mode === 'nueva' ? 'primary' : 'ghost'} label="Cuenta nueva" onPress={() => setMode('nueva')} style={{ flex: 1, height: 40 }} />
            <Btn kind={mode === 'entrar' ? 'primary' : 'ghost'} label="Ya tengo cuenta" onPress={() => setMode('entrar')} style={{ flex: 1, height: 40 }} />
          </View>
          <Input label="Email" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" placeholder="tu@correo.com" />
          <Input label="Contraseña" value={pw} onChangeText={setPw} secureTextEntry placeholder="Mínimo 6 caracteres" />
          <Btn label={busy ? 'Un momento…' : mode === 'nueva' ? 'Crear cuenta y guardar copia' : 'Entrar y restaurar mi copia'} disabled={busy} onPress={mode === 'nueva' ? crear : entrar} />
        </Card>
      )}
      {msg ? <Txt color={bad ? '#DC2626' : undefined} size={13}>{msg}</Txt> : null}
    </Screen>
  );
}
