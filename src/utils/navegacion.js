import { router } from 'expo-router';

/** Vuelve a la pantalla anterior; si no hay (p. ej. se abrió con un enlace), va a la lista. */
export function volver(respaldo = '/personas') {
  if (router.canGoBack()) router.back();
  else router.replace(respaldo);
}
