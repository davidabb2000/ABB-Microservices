import { View } from 'react-native';
import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { Cargando } from '../componentes/Cargando';
import { EstadoVacio } from '../componentes/EstadoVacio';
import { Boton } from '../componentes/Boton';
import { useSesion } from '../contexto/Sesion';

/**
 * Ruta "/auth": destino del deep link de Google o Facebook (.../auth?codigo=...).
 * El código lo canjea el botón de Google/Facebook (src/utils/oauth.js).
 * En Android, además, el sistema abre esta ruta con el enlace: aquí solo se espera
 * a que la sesión quede abierta (no se canjea otra vez, porque el código es de un solo uso).
 */
export default function RetornoOAuth() {
  const { mensaje } = useLocalSearchParams(); // viene si el backend respondió con ?error=...
  const { token } = useSesion();

  // Cuando el botón termina de abrir la sesión, se pasa a la lista de personas
  if (token) return <Redirect href="/personas" />;

  if (mensaje) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', padding: 20 }}>
        <EstadoVacio
          icono="close-circle-outline"
          titulo="No se pudo iniciar sesión"
          mensaje={mensaje}
          accion="Volver"
          onAccion={() => router.replace('/login')}
        />
      </View>
    );
  }

  return (
    <View style={{ flex: 1, justifyContent: 'center', padding: 20 }}>
      <Cargando />
      <Boton titulo="Volver al inicio" variante="claro" onPress={() => router.replace('/')} />
    </View>
  );
}
