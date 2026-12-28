import { Linking, Platform } from 'react-native';

// Abre la aplicación de música que el móvil trae instalada (la predeterminada). Devuelve false si no se pudo.
export async function openDefaultMusic(): Promise<boolean> {
  try {
    if (Platform.OS === 'android') {
      const IL = require('expo-intent-launcher');
      await IL.startActivityAsync('android.intent.action.MAIN', { category: 'android.intent.category.APP_MUSIC', flags: 268435456 });
      return true;
    }
    if (Platform.OS === 'ios') { await Linking.openURL('music://'); return true; }
  } catch {}
  return false;
}
