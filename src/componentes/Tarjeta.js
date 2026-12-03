import { StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { entrada } from '../tema/animaciones';
import { Presionable } from './Presionable';
import { Rayas } from './Rayas';
import { colores, radios, espacio } from '../tema';

const FONDOS = {
  blanca: colores.blanco,
  oscura: colores.carbon,
  verde: colores.oliva,
  avellana: colores.avellana,
  gris: colores.fondo,
};

/**
 * Tarjeta redondeada (radio 24). Si recibe `onPress` se puede tocar.
 * `orden` hace que entre con una animación escalonada (0, 1, 2...).
 */
export function Tarjeta({ tono = 'blanca', rayas = false, onPress, orden, style, children, ...props }) {
  const fondo = { backgroundColor: FONDOS[tono] || FONDOS.blanca };
  const contenido = (
    <>
      {rayas ? <Rayas color={tono === 'oscura' ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.18)'} /> : null}
      {children}
    </>
  );

  const tarjeta = onPress ? (
    <Presionable onPress={onPress} escala={0.98} style={[estilos.tarjeta, fondo, style]} {...props}>
      {contenido}
    </Presionable>
  ) : (
    <View style={[estilos.tarjeta, fondo, style]} {...props}>
      {contenido}
    </View>
  );

  if (orden === undefined) return tarjeta;
  return (
    <Animated.View entering={entrada(orden)}>
      {tarjeta}
    </Animated.View>
  );
}

const estilos = StyleSheet.create({
  tarjeta: { borderRadius: radios.lg, padding: espacio.lg, overflow: 'hidden' },
});
