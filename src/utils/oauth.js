import * as WebBrowser from 'expo-web-browser';
import * as Linking from 'expo-linking';
import { urlOAuth, canjearCodigoOAuth } from '../api/autenticacion';
import { ErrorApi } from '../api/cliente';

/**
 * Dirección a la que el backend debe devolver al usuario después de Google
 * o Facebook (deep link). Debe ser igual a la variable APP_REDIRECT_URL de Render.
 *   - En Expo Go:  exp://IP-DE-TU-PC:8081/--/auth
 *   - En una app instalada:  gestionpersonal://auth
 */
export function urlRetornoApp() {
  return Linking.createURL('auth');
}

/**
 * Flujo completo con Google o Facebook (OAuth 2.0, Authorization Code):
 *  1. Abre el navegador seguro del iPhone en /api/auth/{proveedor}
 *  2. El usuario autoriza y el backend redirige al deep link con ?codigo=...
 *  3. Se cambia ese código de un solo uso por el JWT (el token nunca viaja en la URL)
 */
export async function iniciarConProveedor(proveedor) {
  const retorno = urlRetornoApp();
  const resultado = await WebBrowser.openAuthSessionAsync(urlOAuth(proveedor), retorno);

  if (resultado.type !== 'success') {
    return { cancelado: true };
  }

  const { queryParams } = Linking.parse(resultado.url);
  if (queryParams?.error) {
    throw new ErrorApi(String(queryParams.mensaje || 'No se completó el inicio de sesión'), 400);
  }
  if (!queryParams?.codigo) {
    throw new ErrorApi('El servidor no devolvió el código de inicio de sesión', 400);
  }
  return canjearCodigoOAuth(String(queryParams.codigo));
}
