import { Pressable } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { vibracion } from '../utils/vibracion';
import { tiempo } from '../tema/animaciones';

const PressableAnimado = Animated.createAnimatedComponent(Pressable);

/**
 * Base de todo lo que se toca: al presionar se encoge apenas (2–3 %) con una
 * transición corta (Reanimated, corre en el hilo de UI) y vibra suave.
 */
export function Presionable({ escala = 0.97, vibrar = true, onPress, disabled, style, children, ...props }) {
  const tamano = useSharedValue(1);
  const estiloAnimado = useAnimatedStyle(() => ({ transform: [{ scale: tamano.value }] }));

  return (
    <PressableAnimado
      onPressIn={() => {
        tamano.value = withTiming(escala, tiempo(110));
      }}
      onPressOut={() => {
        tamano.value = withTiming(1, tiempo(160));
      }}
      onPress={(e) => {
        if (vibrar) vibracion.toque();
        onPress?.(e);
      }}
      disabled={disabled}
      style={[style, estiloAnimado]}
      {...props}
    >
      {children}
    </PressableAnimado>
  );
}
