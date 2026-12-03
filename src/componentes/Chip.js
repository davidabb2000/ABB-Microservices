import { useEffect } from 'react';
import { StyleSheet } from 'react-native';
import Animated, { interpolateColor, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { Presionable } from './Presionable';
import { colores, fuentes, radios, espacio } from '../tema';

/** Píldora seleccionable (como "Living Room / Kitchen"). Activa = negra. */
export function Chip({ texto, activo = false, onPress, icono, style }) {
  const progreso = useSharedValue(activo ? 1 : 0);

  useEffect(() => {
    progreso.value = withTiming(activo ? 1 : 0, { duration: 220 });
  }, [activo, progreso]);

  const estiloFondo = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(progreso.value, [0, 1], [colores.blanco, colores.carbon]),
  }));
  const estiloTexto = useAnimatedStyle(() => ({
    color: interpolateColor(progreso.value, [0, 1], [colores.carbon, colores.blanco]),
  }));

  return (
    <Presionable
      onPress={onPress}
      escala={0.96}
      accessibilityRole="button"
      accessibilityState={{ selected: activo }}
      style={style}
    >
      <Animated.View style={[estilos.chip, estiloFondo]}>
        {icono ? <Ionicons name={icono} size={15} color={activo ? colores.blanco : colores.carbon} /> : null}
        <Animated.Text style={[estilos.texto, estiloTexto]} numberOfLines={1}>
          {texto}
        </Animated.Text>
      </Animated.View>
    </Presionable>
  );
}

const estilos = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    height: 40,
    paddingHorizontal: espacio.lg,
    borderRadius: radios.pildora,
  },
  texto: { fontFamily: fuentes.media, fontSize: 13 },
});
