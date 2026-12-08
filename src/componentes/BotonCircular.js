import { Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colores } from '../tema';

/**
 * Botón redondo con un ícono (el "+", volver, editar, cerrar...).
 *   <BotonCircular icono="add" oscuro onPress={...} />
 * Props: oscuro (fondo negro), verde (fondo verde), tamano (por defecto 44).
 */
export function BotonCircular({ icono, onPress, oscuro, verde, tamano = 44 }) {
  let fondo = colores.blanco;
  if (oscuro) fondo = colores.carbon;
  if (verde) fondo = colores.oliva;

  return (
    <Pressable
      onPress={onPress}
      hitSlop={6} // área táctil un poco más grande que el círculo
      style={({ pressed }) => ({
        width: tamano,
        height: tamano,
        borderRadius: tamano / 2,
        backgroundColor: fondo,
        alignItems: 'center',
        justifyContent: 'center',
        opacity: pressed ? 0.7 : 1,
      })}
    >
      <Ionicons name={icono} size={tamano * 0.45} color={oscuro ? colores.blanco : colores.carbon} />
    </Pressable>
  );
}
