import { forwardRef, useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import Animated, { FadeOut, interpolateColor, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { aparecer } from '../tema/animaciones';
import { Ionicons } from '@expo/vector-icons';
import { Texto } from './Texto';
import { colores, fuentes, radios, espacio } from '../tema';

/**
 * Campo de texto con etiqueta, ícono y mensaje de error.
 * El borde se anima a negro al enfocar y a rojo si hay error.
 * Con `secreto` agrega el ojo para mostrar/ocultar la contraseña.
 */
export const Campo = forwardRef(function Campo(
  { etiqueta, icono, error, secreto = false, ayuda, style, onFocus, onBlur, ...props },
  ref
) {
  const [oculto, setOculto] = useState(secreto);
  const foco = useSharedValue(0);

  const estiloBorde = useAnimatedStyle(() => ({
    borderColor: error
      ? colores.error
      : interpolateColor(foco.value, [0, 1], [colores.blanco, colores.carbon]),
  }));

  return (
    <View style={[estilos.contenedor, style]}>
      {etiqueta ? (
        <Texto variante="diminuto" style={estilos.etiqueta}>
          {etiqueta.toUpperCase()}
        </Texto>
      ) : null}
      <Animated.View style={[estilos.caja, estiloBorde]}>
        {icono ? <Ionicons name={icono} size={19} color={colores.textoSuave} /> : null}
        <TextInput
          ref={ref}
          style={estilos.entrada}
          placeholderTextColor={colores.textoTenue}
          secureTextEntry={oculto}
          selectionColor={colores.carbon}
          onFocus={(e) => {
            foco.value = withTiming(1, { duration: 180 });
            onFocus?.(e);
          }}
          onBlur={(e) => {
            foco.value = withTiming(0, { duration: 180 });
            onBlur?.(e);
          }}
          {...props}
        />
        {secreto ? (
          <Pressable
            onPress={() => setOculto((o) => !o)}
            hitSlop={10}
            accessibilityLabel={oculto ? 'Mostrar contraseña' : 'Ocultar contraseña'}
          >
            <Ionicons name={oculto ? 'eye-outline' : 'eye-off-outline'} size={20} color={colores.textoSuave} />
          </Pressable>
        ) : null}
      </Animated.View>
      {error ? (
        <Animated.View entering={aparecer} exiting={FadeOut.duration(120)} style={estilos.error}>
          <Ionicons name="alert-circle" size={14} color={colores.error} />
          <Texto variante="pequeno" color={colores.error} style={estilos.textoError}>
            {error}
          </Texto>
        </Animated.View>
      ) : ayuda ? (
        <Texto variante="pequeno" style={estilos.ayuda}>
          {ayuda}
        </Texto>
      ) : null}
    </View>
  );
});

const estilos = StyleSheet.create({
  contenedor: { gap: 6 },
  etiqueta: { marginLeft: 6 },
  caja: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: espacio.sm,
    backgroundColor: colores.blanco,
    borderRadius: radios.md,
    borderWidth: 1.5,
    paddingHorizontal: espacio.lg,
    minHeight: 54,
  },
  entrada: {
    flex: 1,
    fontFamily: fuentes.regular,
    fontSize: 15,
    color: colores.texto,
    paddingVertical: 14,
  },
  error: { flexDirection: 'row', alignItems: 'center', gap: 5, marginLeft: 6 },
  textoError: { flexShrink: 1 },
  ayuda: { marginLeft: 6 },
});
