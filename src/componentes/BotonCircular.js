import { StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Presionable } from './Presionable';
import { colores } from '../tema';

/** Botón redondo con ícono de línea (como el "+", la campana o las flechas del diseño) */
export function BotonCircular({
  icono,
  onPress,
  oscuro = false,
  verde = false,
  punto = false,
  tamano = 44,
  etiqueta,
  style,
}) {
  const fondo = oscuro ? colores.carbon : verde ? colores.oliva : colores.blanco;
  const color = oscuro ? colores.blanco : colores.carbon;
  return (
    <Presionable
      onPress={onPress}
      escala={0.94}
      accessibilityRole="button"
      accessibilityLabel={etiqueta || icono}
      hitSlop={6}
      style={[estilos.base, { width: tamano, height: tamano, borderRadius: tamano / 2, backgroundColor: fondo }, style]}
    >
      <Ionicons name={icono} size={tamano * 0.44} color={color} />
      {punto ? <View style={estilos.punto} /> : null}
    </Presionable>
  );
}

const estilos = StyleSheet.create({
  base: { alignItems: 'center', justifyContent: 'center' },
  punto: {
    position: 'absolute',
    top: 9,
    right: 10,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colores.error,
    borderWidth: 1.5,
    borderColor: colores.blanco,
  },
});
