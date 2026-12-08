import { Redirect, Stack } from 'expo-router';
import { useSesion } from '../../contexto/Sesion';

/**
 * Layout de las pantallas públicas: bienvenida, login, registro y verificar.
 * Si ya hay sesión, salta directo a la lista de personas.
 */
export default function LayoutPublico() {
  const { cargando, token } = useSesion();
  if (cargando) return null;
  if (token) return <Redirect href="/personas" />;
  return <Stack screenOptions={{ headerShown: false }} />;
}
