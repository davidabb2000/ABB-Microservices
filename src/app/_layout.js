import { useEffect } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import { useFonts, Sora_300Light, Sora_400Regular, Sora_500Medium, Sora_600SemiBold } from '@expo-google-fonts/sora';
import { ProveedorAviso } from '../contexto/Aviso';
import { ProveedorSesion } from '../contexto/Sesion';
import { colores } from '../tema';

// Mantiene la pantalla de carga (splash) hasta que la fuente esté lista
SplashScreen.preventAutoHideAsync();

/**
 * Layout raíz: es lo primero que se dibuja.
 * Carga la fuente Sora y envuelve toda la app con los avisos y la sesión.
 */
export default function LayoutRaiz() {
  const [fuentesListas] = useFonts({ Sora_300Light, Sora_400Regular, Sora_500Medium, Sora_600SemiBold });

  useEffect(() => {
    if (fuentesListas) SplashScreen.hideAsync();
  }, [fuentesListas]);

  if (!fuentesListas) return null;

  return (
    <ProveedorAviso>
      <ProveedorSesion>
        <StatusBar style="dark" />
        {/* Stack: pila de pantallas. headerShown: false porque cada pantalla dibuja su propio encabezado */}
        <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colores.fondo } }} />
      </ProveedorSesion>
    </ProveedorAviso>
  );
}
