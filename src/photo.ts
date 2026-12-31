import * as ImagePicker from 'expo-image-picker';
import * as IM from 'expo-image-manipulator';
import { Platform } from 'react-native';

// Foto pequeña (cuadrada, 160 px) como data-URI, para guardarla en la base de datos.
export async function pickSmallPhoto(): Promise<string | null> {
  const u = await pickPhoto({ square: true });
  if (!u) return null;
  try {
    const r = await IM.manipulateAsync(u, [{ resize: { width: 160, height: 160 } }], { compress: 0.6, format: IM.SaveFormat.JPEG, base64: true });
    return r.base64 ? `data:image/jpeg;base64,${r.base64}` : null;
  } catch { return null; }
}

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

// Foto hecha durante la carrera: la cámara (o la galería en la web), reducida a 640 px y guardada como data-URI.
export async function takeRunPhoto(): Promise<string | null> {
  const u = await pickPhoto({ camera: true });
  if (!u) return null;
  try {
    const r = await IM.manipulateAsync(u, [{ resize: { width: 640 } }], { compress: 0.55, format: IM.SaveFormat.JPEG, base64: true });
    return r.base64 ? `data:image/jpeg;base64,${r.base64}` : u;
  } catch { return u; }
}
