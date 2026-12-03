import { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { EstadoVacio } from '../componentes/EstadoVacio';
import { canjearCodigoOAuth } from '../api/autenticacion';
import { useSesion } from '../contexto/Sesion';
import { colores } from '../tema';

// Códigos ya canjeados en esta sesión de la app (cada código sirve una sola vez)
const canjeados = new Set();

/**
 * Destino del deep link .../auth?codigo=... (o ?error=...).
 * Normalmente el código lo recibe directamente el botón de Google/Facebook;
 * esta pantalla cubre el caso en que el sistema abre la app con el enlace.
 */
export default function RetornoOAuth() {
  const { codigo, error, mensaje } = useLocalSearchParams();
  const { token, abrirSesion } = useSesion();
  const [fallo, setFallo] = useState(error ? String(mensaje || 'No se completó el inicio de sesión') : null);

  useEffect(() => {
    if (!codigo || token || canjeados.has(codigo)) return;
    canjeados.add(codigo);
    canjearCodigoOAuth(String(codigo))
      .then(abrirSesion)
      .catch((e) => setFallo(e.message));
  }, [codigo, token, abrirSesion]);

  if (token) return <Redirect href="/personas" />;

  if (fallo || !codigo) {
    return (
      <View style={estilos.centro}>
        <EstadoVacio
          error
          icono="close-circle-outline"
          titulo="No se pudo iniciar sesión"
          mensaje={fallo || 'El enlace no trae un código válido.'}
          accion="Volver"
          onAccion={() => router.replace('/login')}
        />
      </View>
    );
  }

  return (
    <View style={estilos.centro}>
      <ActivityIndicator color={colores.carbon} />
    </View>
  );
}

const estilos = StyleSheet.create({
  centro: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colores.fondo, padding: 24 },
});
