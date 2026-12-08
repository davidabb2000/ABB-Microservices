import { View } from 'react-native';
import { Texto } from './Texto';
import { colores } from '../tema';
import { iniciales } from '../utils/formatos';

/**
 * Círculo con las iniciales de una persona.
 *   <Avatar nombre="María Peñaloza" tamano={48} />
 * Con oscuro, el círculo es negro con letras verdes (se usa para tu cuenta).
 */
export function Avatar({ nombre, tamano = 48, oscuro }) {
  return (
    <View
      style={{
        width: tamano,
        height: tamano,
        borderRadius: tamano / 2,
        backgroundColor: oscuro ? colores.carbon : colores.olivaSuave,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Texto variante="fuerte" color={oscuro ? colores.oliva : colores.olivaOscuro} style={{ fontSize: tamano * 0.35 }}>
        {iniciales(nombre)}
      </Texto>
    </View>
  );
}
