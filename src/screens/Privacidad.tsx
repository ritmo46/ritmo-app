import React, { useState } from 'react';
import { Linking, Share, Text, View } from 'react-native';
import { APP_VERSION, PRIVACY_URL, SUPPORT_EMAIL } from '../config';
import { DEFAULTS, useApp } from '../theme';
import { Btn, Card, Hdr, Row, Screen, Sheet, Txt, H } from '../ui';

const POLITICA = [
  ['Qué datos usa Ritmo', 'Ubicación precisa solo mientras grabas una actividad, creas una ruta o consultas el tiempo (nunca en segundo plano). Fotos que tú eliges o haces para tu perfil, tus actividades o tu club. Tu perfil, avatar, actividades, rutas y ajustes.'],
  ['Dónde se guardan', 'En tu dispositivo. Solo si usas clubes o la copia de seguridad en la nube, parte de tus datos se guardan en nuestro servidor (Supabase): tu nombre, los km del mes, un resumen de tus actividades (deporte, km y tiempo) para tus compañeros de club, tu usuario público (@nombre) y a quién sigues, los kudos, los mensajes del chat del club, la foto del club y, si activas la copia, tus actividades. Ritmo no vende tus datos ni muestra anuncios.'],
  ['Con quién se comparten', 'Open-Meteo (tiempo y búsqueda de ciudades), BigDataCloud (nombre del lugar donde estás) y un servicio de ubicación aproximada por IP (solo si no das permiso de ubicación) reciben coordenadas o tu IP, sin tu nombre. Los mapas de OpenStreetMap se descargan desde sus servidores, que ven tu IP. Los miembros de tus clubes ven tu nombre, tus km del mes y tus mensajes.'],
  ['Tus derechos', 'Puedes exportar tus datos y borrar tu cuenta y todos tus datos en cualquier momento desde esta pantalla. También puedes pedirlo por correo.'],
  ['Menores', 'Ritmo no está dirigida a menores de 13 años.'],
];
const TERMINOS = 'Ritmo es una app de entrenamiento y no sustituye el consejo médico. Corre con precaución, respeta el tráfico y tu seguridad. Las estadísticas son orientativas. Al usar la app aceptas estas condiciones y la política de privacidad.';

export default function Privacidad({ navigation }: any) {
  const { t, s, set } = useApp();
  const [sheet, setSheet] = useState<'' | 'pol' | 'ter' | 'del'>('');
  const exportar = () => Share.share({ title: 'Mis datos de Ritmo', message: JSON.stringify({ perfil: { nombre: s.name, unidades: s.units }, clubes: s.clubs, dispositivos: s.devices, actividadesSubidas: s.uploads, rutasOffline: s.offline }, null, 2) }).catch(() => {});
  const borrar = () => { set({ ...DEFAULTS, loggedIn: false }); setSheet(''); navigation.reset({ index: 0, routes: [{ name: 'Welcome' }] }); };
  return (
    <Screen>
      <Hdr nav={navigation} title="Privacidad y datos" center />
      <Card style={{ paddingVertical: 4 }}>
        <Row title="Política de privacidad" onPress={() => setSheet('pol')} />
        <Row title="Términos de uso" onPress={() => setSheet('ter')} />
        <Row title="Exportar mis datos" sub="Compártelos en formato texto" onPress={exportar} />
        <Row title="Contacto y soporte" sub={SUPPORT_EMAIL} onPress={() => Linking.openURL('mailto:' + SUPPORT_EMAIL).catch(() => {})} last />
      </Card>
      <Btn kind="ghost" label="Borrar mi cuenta y mis datos" onPress={() => setSheet('del')} textColor="#E5192B" />
      <Txt muted size={12} style={{ textAlign: 'center' }}>Ritmo · versión {APP_VERSION}</Txt>
      <Sheet visible={sheet === 'pol'} onClose={() => setSheet('')} title="Política de privacidad">
        {POLITICA.map(([h, b]) => <View key={h} style={{ gap: 2, marginBottom: 8 }}><Text style={{ color: t.text, fontSize: 15, ...H }}>{h}</Text><Txt muted size={13}>{b}</Txt></View>)}
        <Btn kind="ghost" label="Leer la política completa en la web" onPress={() => Linking.openURL(PRIVACY_URL).catch(() => {})} />
      </Sheet>
      <Sheet visible={sheet === 'ter'} onClose={() => setSheet('')} title="Términos de uso"><Txt muted size={13}>{TERMINOS}</Txt></Sheet>
      <Sheet visible={sheet === 'del'} onClose={() => setSheet('')} title="¿Borrar todo?">
        <Txt muted size={13}>Se eliminarán tu cuenta, perfil, avatar, fotos, actividades subidas y ajustes de este dispositivo. No se puede deshacer.</Txt>
        <Btn label="Sí, borrar todo" onPress={borrar} />
        <Btn kind="ghost" label="Cancelar" onPress={() => setSheet('')} />
      </Sheet>
    </Screen>
  );
}
