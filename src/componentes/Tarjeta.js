import { Pressable, View } from 'react-native';
import { colores } from '../tema';

const FONDOS = {
  blanca: colores.blanco,
  oscura: colores.carbon,
  verde: colores.oliva,
  avellana: colores.avellana,
};

/**
 * Tarjeta con esquinas redondeadas (radio 24), el elemento principal del diseño.
 *   <Tarjeta tono="verde">...</Tarjeta>
 * Si recibe onPress, se puede tocar.
 */
export function Tarjeta({ tono = 'blanca', onPress, style, children }) {
  const estilo = { backgroundColor: FONDOS[tono], borderRadius: 24, padding: 16 };

  if (onPress) {
    return (
      <Pressable onPress={onPress} style={({ pressed }) => [estilo, { opacity: pressed ? 0.8 : 1 }, style]}>
        {children}
      </Pressable>
    );
  }
  return <View style={[estilo, style]}>{children}</View>;
}
