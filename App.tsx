import React from 'react';
import { View } from 'react-native';
import { useFonts } from 'expo-font';
import { Inter_400Regular } from '@expo-google-fonts/inter/400Regular';
import { Inter_600SemiBold } from '@expo-google-fonts/inter/600SemiBold';
import { Inter_700Bold } from '@expo-google-fonts/inter/700Bold';
import { SpaceGrotesk_700Bold } from '@expo-google-fonts/space-grotesk/700Bold';
import { Icon } from './src/icons';
import { NavigationContainer, DefaultTheme, DarkTheme } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { AppProvider, useApp } from './src/theme';
import { Login, Register, Welcome } from './src/screens/Auth';
import Inicio from './src/screens/Inicio';
import Historial from './src/screens/Historial';
import Grabar from './src/screens/Grabar';
import Rutas from './src/screens/Rutas';
import RutaCrear from './src/screens/RutaCrear';
import Clubes from './src/screens/Clubes';
import SOS from './src/screens/SOS';
import Copia from './src/screens/Copia';
import Logros from './src/screens/Logros';
import Anio from './src/screens/Anio';
import Feed from './src/screens/Feed';
import Personas from './src/screens/Personas';
import Rangos from './src/screens/Rangos';
import { saveBackup, savedEmail } from './src/cloud';
import Perfil from './src/screens/Perfil';
import Resumen from './src/screens/Resumen';
import Subir from './src/screens/Subir';
import Privacidad from './src/screens/Privacidad';
import Retos from './src/screens/Retos';
import Tiempo from './src/screens/Tiempo';
import Zapatillas from './src/screens/Zapatillas';
import Ajustes from './src/screens/Ajustes';
import Plus from './src/screens/Plus';
import Analisis from './src/screens/Analisis';
import Plan from './src/screens/Plan';
import Series from './src/screens/Series';
import BiciHome from './src/screens/Bici';
import MotoHome, { MotoDetalle } from './src/screens/Moto';
import Dispositivos from './src/screens/Dispositivos';
import AvatarScreen from './src/screens/Avatar';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();
const ICON: Record<string, any> = { Inicio: 'home', Historial: 'chart', Grabar: 'record', Rutas: 'routes', Perfil: 'user' };

function Tabs() {
  const { t, s } = useApp();
  return (
    <Tab.Navigator screenOptions={({ route }) => ({
      headerShown: false, tabBarActiveTintColor: t.accent, tabBarInactiveTintColor: t.muted,
      tabBarStyle: { backgroundColor: t.bg, borderTopColor: t.border },
      tabBarIcon: ({ color }) => route.name === 'Grabar' ? <View style={{ width: 54, height: 54, borderRadius: 27, backgroundColor: t.accent, alignItems: 'center', justifyContent: 'center', marginTop: -6 }}><Icon name="record" size={28} color={t.onAccent} /></View> : <Icon name={ICON[route.name]} size={24} color={color} />,
      tabBarLabel: route.name === 'Grabar' ? () => null : undefined,
      tabBarLabelStyle: { fontSize: 11, fontFamily: 'Inter_600SemiBold' },
    })}>
      <Tab.Screen name="Inicio" component={Inicio} />
      <Tab.Screen name="Historial" component={Historial} options={{ title: 'Historial' }} />
      <Tab.Screen name="Grabar" component={Grabar} />
      <Tab.Screen name="Rutas" component={Rutas} />
      <Tab.Screen name="Perfil" component={Perfil} />
    </Tab.Navigator>
  );
}

function Root() {
  const { t, s } = useApp();
  const base = t.dark ? DarkTheme : DefaultTheme;
  return (
    <NavigationContainer theme={{ ...base, colors: { ...base.colors, background: t.bg, card: t.bg, text: t.text, border: t.border, primary: t.accent } }}>
      <StatusBar style={t.dark ? 'light' : 'dark'} />
      <Stack.Navigator initialRouteName={s.loggedIn ? 'Main' : 'Welcome'} screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Welcome" component={Welcome} />
        <Stack.Screen name="Login" component={Login} />
        <Stack.Screen name="Register" component={Register} />
        <Stack.Screen name="Main" component={Tabs} />
        <Stack.Screen name="Resumen" component={Resumen} />
        <Stack.Screen name="Subir" component={Subir} />
        <Stack.Screen name="Privacidad" component={Privacidad} />
        <Stack.Screen name="Retos" component={Retos} />
        <Stack.Screen name="Tiempo" component={Tiempo} />
        <Stack.Screen name="Zapatillas" component={Zapatillas} />
        <Stack.Screen name="Ajustes" component={Ajustes} />
        <Stack.Screen name="Plus" component={Plus} />
        <Stack.Screen name="Analisis" component={Analisis} />
        <Stack.Screen name="Plan" component={Plan} />
        <Stack.Screen name="Series" component={Series} />
        <Stack.Screen name="Dispositivos" component={Dispositivos} />
        <Stack.Screen name="Avatar" component={AvatarScreen} />
        <Stack.Screen name="RutaCrear" component={RutaCrear} />
        <Stack.Screen name="Clubes" component={Clubes} />
        <Stack.Screen name="SOS" component={SOS} />
        <Stack.Screen name="Copia" component={Copia} />
        <Stack.Screen name="Logros" component={Logros} />
        <Stack.Screen name="Anio" component={Anio} />
        <Stack.Screen name="Feed" component={Feed} />
        <Stack.Screen name="Personas" component={Personas} />
        <Stack.Screen name="Rangos" component={Rangos} />
        <Stack.Screen name="Bici" component={BiciHome} />
        <Stack.Screen name="Moto" component={MotoHome} />
        <Stack.Screen name="MotoDetalle" component={MotoDetalle} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
// Copia automática: si hay cuenta con email, guarda la copia unos segundos después de cada cambio importante.
function AutoBackup() {
  const { s } = useApp();
  const key = [s.uploads.length, (s.routes || []).length, (s.goals || []).length, (s.shoes || []).length, (s.clubs || []).length, s.fullName, s.city].join('|');
  const first = React.useRef(true);
  React.useEffect(() => {
    if (first.current) { first.current = false; return; }
    const id = setTimeout(async () => { try { if (await savedEmail()) await saveBackup(s); } catch {} }, 5000);
    return () => clearTimeout(id);
  }, [key]);
  return null;
}
export default function App() {
  const [ok] = useFonts({ Inter_400Regular, Inter_600SemiBold, Inter_700Bold, SpaceGrotesk_700Bold });
  if (!ok) return null;
  return <SafeAreaProvider><AppProvider><AutoBackup /><Root /></AppProvider></SafeAreaProvider>;
}
