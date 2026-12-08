import { Redirect } from 'expo-router';
import { Tabs } from 'expo-router/tabs';
import { useSesion } from '../../contexto/Sesion';
import { BarraInferior } from '../../componentes/BarraInferior';
import { Cargando } from '../../componentes/Cargando';
import { colores } from '../../tema';

/**
 * Layout de la zona privada (solo con sesión): 4 pestañas con la barra flotante.
 * Las pestañas son los archivos de esta carpeta: personas, redes, reporte y perfil.
 */
export default function LayoutPrivado() {
  const { cargando, token } = useSesion();

  // Mientras se lee la sesión guardada no se muestra nada (así ninguna petición sale sin token)
  if (cargando) return <Cargando />;
  // Sin sesión no se puede entrar aquí
  if (!token) return <Redirect href="/bienvenida" />;

  return (
    <Tabs
      tabBar={() => <BarraInferior />} // nuestra propia barra en vez de la de iOS
      screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: colores.fondo } }}
    >
      {/* Cada pestaña se declara aquí (Expo Router no muestra las que no están declaradas) */}
      <Tabs.Screen name="personas" />
      <Tabs.Screen name="redes" />
      <Tabs.Screen name="reporte" />
      <Tabs.Screen name="perfil" />
    </Tabs>
  );
}
