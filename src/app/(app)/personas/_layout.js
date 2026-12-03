import { Stack } from 'expo-router';
import { colores } from '../../../tema';

/** Pila de la pestaña Personas: lista -> detalle -> formulario */
export default function LayoutPersonas() {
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
