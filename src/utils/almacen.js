import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';

// Guarda datos de la sesión de forma segura.
// En el iPhone usa SecureStore (Keychain, cifrado). En la versión web
// (solo para pruebas) usa localStorage porque SecureStore no existe ahí.
const esWeb = Platform.OS === 'web';

export async function guardar(clave, valor) {
  try {
    if (esWeb) window.localStorage.setItem(clave, valor);
    else await SecureStore.setItemAsync(clave, valor);
  } catch {
    // Si el almacenamiento falla la app sigue funcionando; solo no recordará la sesión
  }
}

export async function leer(clave) {
  try {
    return esWeb ? window.localStorage.getItem(clave) : await SecureStore.getItemAsync(clave);
  } catch {
    return null;
  }
}

export async function borrar(clave) {
  try {
    if (esWeb) window.localStorage.removeItem(clave);
    else await SecureStore.deleteItemAsync(clave);
  } catch {
    // nada que hacer
  }
}
