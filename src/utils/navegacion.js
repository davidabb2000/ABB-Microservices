import { router } from 'expo-router';

/** Vuelve a la pantalla anterior. Si no hay anterior, va a la lista de personas. */
export function volver() {
  if (router.canGoBack()) router.back();
  else router.replace('/personas');
}
