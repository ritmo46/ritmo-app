import * as ImagePicker from 'expo-image-picker';
import { Platform } from 'react-native';

// Elige una foto de la galería (o hace una con la cámara). Devuelve una URI/data-URI o null.
export async function pickPhoto(opts: { camera?: boolean; square?: boolean } = {}): Promise<string | null> {
  const common: ImagePicker.ImagePickerOptions = { mediaTypes: ['images'], quality: 0.5, allowsEditing: !!opts.square, aspect: opts.square ? [1, 1] : undefined, base64: Platform.OS === 'web' ? false : false };
  try {
    if (opts.camera && Platform.OS !== 'web') {
      const p = await ImagePicker.requestCameraPermissionsAsync();
      if (!p.granted) return null;
      const r = await ImagePicker.launchCameraAsync(common);
      return r.canceled ? null : r.assets[0].uri;
    }
    if (Platform.OS !== 'web') {
      const p = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!p.granted) return null;
    }
    const r = await ImagePicker.launchImageLibraryAsync(common);
    return r.canceled ? null : r.assets[0].uri;
  } catch { return null; }
}
