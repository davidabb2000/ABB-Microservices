import { useEffect } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import Animated, { interpolateColor, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { tiempo } from '../tema/animaciones';
import { colores } from '../tema';
import { vibracion } from '../utils/vibracion';

/** Interruptor animado (activo = verde oliva) */
export function Interruptor({ valor, onCambiar, deshabilitado = false, etiqueta }) {
  const progreso = useSharedValue(valor ? 1 : 0);

  useEffect(() => {
    progreso.value = withTiming(valor ? 1 : 0, tiempo(200));
  }, [valor, progreso]);

  const estiloPista = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(progreso.value, [0, 1], ['#E4E4E4', colores.oliva]),
  }));
  const estiloBola = useAnimatedStyle(() => ({ transform: [{ translateX: progreso.value * 20 }] }));

  return (
    <Pressable
      onPress={() => {
        vibracion.seleccion();
        onCambiar(!valor);
      }}
      disabled={deshabilitado}
      accessibilityRole="switch"
      accessibilityLabel={etiqueta}
      accessibilityState={{ checked: valor, disabled: deshabilitado }}
      hitSlop={8}
      style={{ opacity: deshabilitado ? 0.5 : 1 }}
    >
      <Animated.View style={[estilos.pista, estiloPista]}>
        <Animated.View style={[estilos.bola, estiloBola]} />
      </Animated.View>
    </Pressable>
  );
}

const estilos = StyleSheet.create({
  pista: { width: 48, height: 28, borderRadius: 14, padding: 3, justifyContent: 'center' },
  bola: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: colores.blanco,
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 3,
    shadowOffset: { width: 0, height: 1 },
    elevation: 2,
  },
});
