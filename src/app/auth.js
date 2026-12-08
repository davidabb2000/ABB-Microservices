import { useEffect, useState } from 'react';
import { View } from 'react-native';
import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { Cargando } from '../componentes/Cargando';
import { EstadoVacio } from '../componentes/EstadoVacio';
import { canjearCodigoOAuth } from '../api/autenticacion';
import { useSesion } from '../contexto/Sesion';

/**
 * Ruta "/auth": destino del deep link .../auth?codigo=... de Google o Facebook.
 * Normalmente el botón de Google/Facebook recibe el código directamente;
 * esta pantalla cubre el caso en que el iPhone abre la app con el enlace.
 */
export default function RetornoOAuth() {
  const { codigo, mensaje } = useLocalSearchParams(); // parámetros de la dirección
  const { token, abrirSesion } = useSesion();
  const [fallo, setFallo] = useState(mensaje || null);

  // Se ejecuta una vez: cambia el código por la sesión
  useEffect(() => {
    if (codigo && !token) {
      canjearCodigoOAuth(codigo)
        .then(abrirSesion)
        .catch((e) => setFallo(e.message));
    }
  }, []);

  if (token) return <Redirect href="/personas" />;

  if (fallo || !codigo) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', padding: 20 }}>
        <EstadoVacio
          icono="close-circle-outline"
          titulo="No se pudo iniciar sesión"
          mensaje={fallo || 'El enlace no trae un código.'}
          accion="Volver"
          onAccion={() => router.replace('/login')}
        />
      </View>
    );
  }

  return <Cargando />;
}
