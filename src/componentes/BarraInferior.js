import { useEffect } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { usePathname } from 'expo-router';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { tiempo } from '../tema/animaciones';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { colores } from '../tema';
import { vibracion } from '../utils/vibracion';

const PESTANAS = {
  personas: { icono: 'people-outline', activo: 'people', nombre: 'Personas' },
  redes: { icono: 'share-social-outline', activo: 'share-social', nombre: 'Redes sociales' },
  reporte: { icono: 'document-text-outline', activo: 'document-text', nombre: 'Reporte' },
  perfil: { icono: 'person-circle-outline', activo: 'person-circle', nombre: 'Perfil' },
};
const ANCHO = 54;
const SEPARACION = 6;

/**
 * Barra de navegación flotante del diseño: píldora negra con un círculo blanco
 * que se desliza suavemente hasta la pestaña activa, con el puntito verde.
 * Se esconde sola cuando entras a un detalle o formulario.
 */
export function BarraInferior({ state, emitter, navigateToTab }) {
  const insets = useSafeAreaInsets();
  const ruta = usePathname();
  const rutas = state.routes.filter((r) => PESTANAS[r.name]);
  const rutaActiva = state.routes[state.index];
  const indiceActivo = Math.max(0, rutas.findIndex((r) => r.key === rutaActiva.key));
  // Se oculta dentro de un detalle o formulario: /personas/5, /personas/formulario
  const oculta = /^\/personas\/.+/.test(ruta);

  const posicion = useSharedValue(indiceActivo);
  const visible = useSharedValue(1);

  useEffect(() => {
    posicion.value = withTiming(indiceActivo, tiempo(260));
  }, [indiceActivo, posicion]);

  useEffect(() => {
    visible.value = withTiming(oculta ? 0 : 1, tiempo(240));
  }, [oculta, visible]);

  const estiloIndicador = useAnimatedStyle(() => ({
    transform: [{ translateX: posicion.value * (ANCHO + SEPARACION) }],
  }));
  const estiloBarra = useAnimatedStyle(() => ({
    opacity: visible.value,
    transform: [{ translateY: (1 - visible.value) * 130 }],
  }));

  return (
    <Animated.View
      pointerEvents={oculta ? 'none' : 'box-none'}
      style={[estilos.contenedor, { bottom: insets.bottom + 10 }, estiloBarra]}
    >
      <View style={estilos.barra} accessibilityRole="tablist">
        <Animated.View style={[estilos.indicador, estiloIndicador]}>
          <View style={estilos.punto} />
        </Animated.View>
        {rutas.map((pestana, i) => {
          const activa = i === indiceActivo;
          const p = PESTANAS[pestana.name];
          return (
            <Pressable
              key={pestana.key}
              accessibilityRole="tab"
              accessibilityLabel={p.nombre}
              accessibilityState={{ selected: activa }}
              onPress={() => {
                const evento = emitter.emit({ type: 'tabPress', target: pestana.key, canPreventDefault: true });
                if (!activa && !evento.defaultPrevented) {
                  vibracion.seleccion();
                  navigateToTab(pestana.key);
                }
              }}
              style={estilos.boton}
            >
              <Ionicons name={activa ? p.activo : p.icono} size={23} color={activa ? colores.carbon : colores.blanco} />
            </Pressable>
          );
        })}
      </View>
    </Animated.View>
  );
}

const estilos = StyleSheet.create({
  contenedor: { position: 'absolute', left: 0, right: 0, alignItems: 'center' },
  barra: {
    flexDirection: 'row',
    gap: SEPARACION,
    padding: 6,
    backgroundColor: colores.carbon,
    borderRadius: 999,
    shadowColor: '#000',
    shadowOpacity: 0.22,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 10 },
    elevation: 10,
  },
  indicador: {
    position: 'absolute',
    top: 6,
    left: 6,
    width: ANCHO,
    height: ANCHO,
    borderRadius: ANCHO / 2,
    backgroundColor: colores.blanco,
  },
  punto: {
    position: 'absolute',
    top: 4,
    right: 6,
    width: 9,
    height: 9,
    borderRadius: 5,
    backgroundColor: colores.oliva,
    borderWidth: 2,
    borderColor: colores.carbon,
  },
  boton: { width: ANCHO, height: ANCHO, alignItems: 'center', justifyContent: 'center' },
});
