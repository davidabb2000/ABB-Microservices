import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Texto } from './Texto';
import { colores } from '../tema';

// Colores de cada variante: fondo del botón y color del texto
const VARIANTES = {
  oscuro: { fondo: colores.carbon, texto: colores.blanco },
  verde: { fondo: colores.oliva, texto: colores.carbon },
  claro: { fondo: colores.blanco, texto: colores.carbon },
  peligro: { fondo: colores.errorSuave, texto: colores.error },
};

/**
 * Botón en forma de píldora.
 *   <Boton titulo="Entrar" onPress={entrar} cargando={enviando} />
 * Props: variante ('oscuro' | 'verde' | 'claro' | 'peligro'), icono, flecha,
 *        cargando (muestra un indicador y no deja tocar), style.
 */
export function Boton({ titulo, onPress, variante = 'oscuro', icono, flecha, cargando, style }) {
  const color = VARIANTES[variante];
  return (
    <Pressable
      onPress={onPress}
      disabled={cargando}
      // Mientras se presiona, el botón se ve un poco más transparente
      style={({ pressed }) => [estilos.boton, { backgroundColor: color.fondo, opacity: pressed ? 0.7 : 1 }, style]}
    >
      {cargando ? (
        <ActivityIndicator color={color.texto} />
      ) : (
        <>
          {icono ? <Ionicons name={icono} size={19} color={color.texto} /> : null}
          <Texto variante="boton" color={color.texto}>
            {titulo}
          </Texto>
          {flecha ? (
            <View style={[estilos.flecha, { backgroundColor: color.texto }]}>
              <Ionicons name="arrow-forward" size={16} color={color.fondo} />
            </View>
          ) : null}
        </>
      )}
    </Pressable>
  );
}

const estilos = StyleSheet.create({
  boton: {
    minHeight: 54,
    borderRadius: 999,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  flecha: { width: 30, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center', marginLeft: 4 },
});
