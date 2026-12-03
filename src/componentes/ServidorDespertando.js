import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { entrada, desaparecer } from '../tema/animaciones';
import { Ionicons } from '@expo/vector-icons';
import { Texto } from './Texto';
import { colores, radios, espacio } from '../tema';

/** true cuando `activo` lleva más de `ms` milisegundos encendido */
export function useEsperaLarga(activo, ms = 6000) {
  const [larga, setLarga] = useState(false);
  useEffect(() => {
    if (!activo) {
      setLarga(false);
      return undefined;
    }
    const t = setTimeout(() => setLarga(true), ms);
    return () => clearTimeout(t);
  }, [activo, ms]);
  return larga;
}

/**
 * Explica la espera cuando una petición tarda: los servicios gratis de Render
 * se duermen y tardan cerca de un minuto en despertar.
 */
export function ServidorDespertando({ visible }) {
  if (!visible) return null;
  return (
    <Animated.View entering={entrada()} exiting={desaparecer} style={estilos.caja}>
      <View style={estilos.icono}>
        <Ionicons name="cloud-outline" size={18} color={colores.avellanaOscuro} />
      </View>
      <Texto variante="pequeno" style={estilos.texto}>
        El servidor se está despertando (Render gratis). La primera vez puede tardar hasta un minuto…
      </Texto>
    </Animated.View>
  );
}

const estilos = StyleSheet.create({
  caja: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: espacio.md,
    backgroundColor: colores.avellanaSuave,
    borderRadius: radios.md,
    padding: espacio.md,
  },
  icono: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colores.blanco,
    alignItems: 'center',
    justifyContent: 'center',
  },
  texto: { flex: 1, color: colores.avellanaOscuro },
});
