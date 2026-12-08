import { Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Texto } from './Texto';
import { colores } from '../tema';

/**
 * Píldora seleccionable (filtros de ciudad, tipo de teléfono, red social).
 *   <Chip texto="Bogotá" activo={ciudad === 'Bogotá'} onPress={() => setCiudad('Bogotá')} />
 * Activa = fondo negro y letra blanca.
 */
export function Chip({ texto, activo, onPress, icono }) {
  const colorTexto = activo ? colores.blanco : colores.carbon;
  return (
    <Pressable onPress={onPress} style={[estilos.chip, { backgroundColor: activo ? colores.carbon : colores.blanco }]}>
      {icono ? <Ionicons name={icono} size={15} color={colorTexto} /> : null}
      <Texto variante="pequeno" color={colorTexto}>
        {texto}
      </Texto>
    </Pressable>
  );
}

const estilos = StyleSheet.create({
  chip: { flexDirection: 'row', alignItems: 'center', gap: 6, height: 40, paddingHorizontal: 16, borderRadius: 999 },
});
