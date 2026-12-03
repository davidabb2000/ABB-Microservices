import { useEffect } from 'react';
import { Platform } from 'react-native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import * as WebBrowser from 'expo-web-browser';
import {
  useFonts,
  Sora_300Light,
  Sora_400Regular,
  Sora_500Medium,
  Sora_600SemiBold,
} from '@expo-google-fonts/sora';
import { ProveedorAviso } from '../contexto/Aviso';
import { ProveedorSesion } from '../contexto/Sesion';
import { colores } from '../tema';

// Mantiene la pantalla de carga hasta que la fuente Sora esté lista
SplashScreen.preventAutoHideAsync().catch(() => {});
// Necesario para cerrar la ventana de Google/Facebook en la versión web
WebBrowser.maybeCompleteAuthSession();

/** Layout raíz: carga fuentes y envuelve la app con los avisos y la sesión. */
export default function LayoutRaiz() {
  const [fuentesListas, errorFuentes] = useFonts({
    Sora_300Light,
    Sora_400Regular,
    Sora_500Medium,
    Sora_600SemiBold,
  });

  useEffect(() => {
    if (fuentesListas || errorFuentes) SplashScreen.hideAsync().catch(() => {});
  }, [fuentesListas, errorFuentes]);

  // Solo en la versión web de prueba: fondo gris también fuera de la app
  useEffect(() => {
    if (Platform.OS === 'web') document.documentElement.style.backgroundColor = colores.fondo;
  }, []);

  if (!fuentesListas && !errorFuentes) return null;

  return (
    <ProveedorAviso>
      <ProveedorSesion>
        <StatusBar style="dark" />
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: colores.fondo },
            animation: 'fade',
          }}
        />
      </ProveedorSesion>
    </ProveedorAviso>
  );
}
