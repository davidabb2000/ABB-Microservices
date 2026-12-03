import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withRepeat, withSequence, withTiming } from 'react-native-reanimated';
import { aparecer, tiempo } from '../tema/animaciones';
import { Texto } from './Texto';
import { colores, radios } from '../tema';

const LARGO = 6;

/**
 * Seis casillas para el código de verificación. Por debajo hay un solo
 * TextInput invisible (así funciona el autocompletado de iOS desde el correo/SMS).
 * ref.current.temblar() sacude las casillas cuando el código es incorrecto.
 */
export const CampoCodigo = forwardRef(function CampoCodigo({ valor, onCambiar, onCompleto, error }, ref) {
  const entrada = useRef(null);
  const desplazamiento = useSharedValue(0);
  const parpadeo = useSharedValue(1);

  useImperativeHandle(ref, () => ({
    temblar: () => {
      // Sacudida corta y suave
      desplazamiento.value = withSequence(
        withTiming(-6, tiempo(70)),
        withTiming(6, tiempo(70)),
        withTiming(-3, tiempo(70)),
        withTiming(0, tiempo(70))
      );
    },
    enfocar: () => entrada.current?.focus(),
  }));

  useEffect(() => {
    parpadeo.value = withRepeat(withSequence(withTiming(0, { duration: 450 }), withTiming(1, { duration: 450 })), -1);
  }, [parpadeo]);

  const estiloFila = useAnimatedStyle(() => ({ transform: [{ translateX: desplazamiento.value }] }));
  const estiloCursor = useAnimatedStyle(() => ({ opacity: parpadeo.value }));

  const cambiar = (texto) => {
    const limpio = texto.replace(/\D/g, '').slice(0, LARGO);
    onCambiar(limpio);
    if (limpio.length === LARGO) onCompleto?.(limpio);
  };

  return (
    <Pressable onPress={() => entrada.current?.focus()} accessibilityLabel="Código de verificación de 6 dígitos">
      <Animated.View style={[estilos.fila, estiloFila]}>
        {Array.from({ length: LARGO }).map((_, i) => {
          const digito = valor[i];
          const activa = i === valor.length;
          return (
            <View
              key={i}
              style={[
                estilos.casilla,
                digito && estilos.llena,
                activa && estilos.activa,
                error && estilos.conError,
              ]}
            >
              {digito ? (
                <Animated.View entering={aparecer}>
                  <Texto variante="numero" style={estilos.digito}>
                    {digito}
                  </Texto>
                </Animated.View>
              ) : activa ? (
                <Animated.View style={[estilos.cursor, estiloCursor]} />
              ) : null}
            </View>
          );
        })}
      </Animated.View>
      <TextInput
        ref={entrada}
        value={valor}
        onChangeText={cambiar}
        keyboardType="number-pad"
        textContentType="oneTimeCode"
        autoComplete="one-time-code"
        maxLength={LARGO}
        autoFocus
        caretHidden
        style={estilos.oculto}
      />
    </Pressable>
  );
});

const estilos = StyleSheet.create({
  fila: { flexDirection: 'row', justifyContent: 'space-between', gap: 8 },
  casilla: {
    flex: 1,
    aspectRatio: 0.82,
    maxWidth: 58,
    borderRadius: radios.md,
    backgroundColor: colores.blanco,
    borderWidth: 1.5,
    borderColor: colores.blanco,
    alignItems: 'center',
    justifyContent: 'center',
  },
  llena: { backgroundColor: colores.olivaSuave, borderColor: colores.olivaSuave },
  activa: { borderColor: colores.carbon },
  conError: { borderColor: colores.error },
  digito: { fontSize: 28 },
  cursor: { width: 2, height: 26, borderRadius: 1, backgroundColor: colores.carbon },
  oculto: { position: 'absolute', opacity: 0, width: 1, height: 1 },
});
