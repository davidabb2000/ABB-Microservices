import * as WebBrowser from 'expo-web-browser';
import * as Linking from 'expo-linking';
import { urlOAuth, canjearCodigoOAuth } from '../api/autenticacion';
import { ErrorApi } from '../api/cliente';

/**
 * Dirección a la que el backend devuelve al usuario después de Google o Facebook (deep link).
 *   En Expo Go:            exp://IP-DE-TU-PC:8081/--/auth  (debe ser igual a APP_REDIRECT_URL en Render)
 *   En la app instalada:   gestionpersonal://auth           (el backend ya la acepta)
 */
export function urlRetornoApp() {
  return Linking.createURL('auth');
}

/**
 * Inicio de sesión con Google o Facebook (OAuth 2.0):
 *  1. Abre el navegador del iPhone en /api/auth/google (o /facebook).
 *  2. El usuario acepta y el backend lo devuelve a la app con ?codigo=...
 *  3. Ese código (de un solo uso) se cambia por el token. El token nunca viaja en la URL.
 * Devuelve { token, cuenta }, o null si el usuario cerró la ventana.
 */
export async function iniciarConProveedor(proveedor) {
  const retorno = urlRetornoApp();
  const resultado = await WebBrowser.openAuthSessionAsync(urlOAuth(proveedor, retorno), retorno);

  // El usuario cerró la ventana sin terminar
  if (resultado.type !== 'success') return null;

  // Lee los parámetros de la dirección: exp://.../auth?codigo=abc
  const parametros = Linking.parse(resultado.url).queryParams || {};
  if (parametros.error) {
    throw new ErrorApi(parametros.mensaje || 'No se completó el inicio de sesión', 400);
  }
  return canjearCodigoOAuth(parametros.codigo);
}
