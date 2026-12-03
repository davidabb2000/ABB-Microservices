import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';
import { colores, radios, espacio } from '../tema';

/** Bloque gris que "respira" mientras carga (skeleton). */
export function Bloque({ ancho = '100%', alto = 14, redondo = 8, style }) {
  const opacidad = useSharedValue(0.45);

  useEffect(() => {
    opacidad.value = withRepeat(withTiming(1, { duration: 750 }), -1, true);
  }, [opacidad]);

  const estilo = useAnimatedStyle(() => ({ opacity: opacidad.value }));
  return <Animated.View style={[{ width: ancho, height: alto, borderRadius: redondo, backgroundColor: '#EAEAEA' }, estilo, style]} />;
}

/** Lista de tarjetas fantasma con la misma forma que las tarjetas reales. */
export function EsqueletoLista({ filas = 5 }) {
  return (
    <View style={estilos.lista}>
      {Array.from({ length: filas }).map((_, i) => (
        <View key={i} style={estilos.tarjeta}>
          <Bloque ancho={48} alto={48} redondo={24} />
          <View style={estilos.textos}>
            <Bloque ancho="65%" />
            <Bloque ancho="40%" alto={11} />
          </View>
          <Bloque ancho={44} alto={30} />
        </View>
      ))}
    </View>
  );
}

const estilos = StyleSheet.create({
  lista: { gap: espacio.md },
  tarjeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: espacio.md,
    backgroundColor: colores.blanco,
    borderRadius: radios.lg,
    padding: espacio.lg,
  },
  textos: { flex: 1, gap: 8 },
});
