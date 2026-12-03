import { ActivityIndicator, View } from 'react-native';
import { Redirect } from 'expo-router';
import { Tabs } from 'expo-router/tabs';
import { useSesion } from '../../contexto/Sesion';
import { BarraInferior } from '../../componentes/BarraInferior';
import { colores } from '../../tema';

/** Zona privada: solo con sesión. Pestañas con la barra flotante personalizada. */
export default function LayoutApp() {
  const { cargando, token } = useSesion();

  // Mientras se lee el token guardado no se monta ninguna pantalla:
  // así ninguna petición sale sin el encabezado Authorization.
  if (cargando) {
    return (
      <View style={{ flex: 1, backgroundColor: colores.fondo, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator color={colores.carbon} />
      </View>
    );
  }
  if (!token) return <Redirect href="/bienvenida" />;

  return (
    <Tabs
      tabBar={(props) => <BarraInferior {...props} />}
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor: colores.fondo },
        animation: 'fade',
      }}
    >
      <Tabs.Screen name="personas" options={{ title: 'Personas' }} />
      <Tabs.Screen name="redes" options={{ title: 'Redes sociales' }} />
      <Tabs.Screen name="reporte" options={{ title: 'Reporte' }} />
      <Tabs.Screen name="perfil" options={{ title: 'Perfil' }} />
    </Tabs>
  );
}
