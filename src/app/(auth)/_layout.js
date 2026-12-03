import { Redirect, Stack } from 'expo-router';
import { useSesion } from '../../contexto/Sesion';
import { colores } from '../../tema';

/** Pantallas públicas. Si ya hay sesión, se salta directo a la app. */
export default function LayoutAutenticacion() {
  const { cargando, token } = useSesion();
  if (cargando) return null;
  if (token) return <Redirect href="/personas" />;

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colores.fondo },
        animation: 'slide_from_right',
      }}
    />
  );
}
