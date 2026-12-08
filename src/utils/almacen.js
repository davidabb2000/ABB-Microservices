import * as SecureStore from 'expo-secure-store';

// Guarda datos en el Keychain del iPhone (almacenamiento cifrado).
// Se usa para recordar la sesión aunque cierres la app.
// El try/catch evita que la app se caiga si el almacenamiento falla.

export async function guardar(clave, valor) {
  try {
    await SecureStore.setItemAsync(clave, valor);
  } catch {
    // si falla, la app sigue funcionando; solo no recordará la sesión
  }
}

export async function leer(clave) {
  try {
    return await SecureStore.getItemAsync(clave);
  } catch {
    return null;
  }
}

export async function borrar(clave) {
  try {
    await SecureStore.deleteItemAsync(clave);
  } catch {
    // nada que hacer
  }
}
