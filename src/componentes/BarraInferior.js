import { Pressable, StyleSheet, View } from 'react-native';
import { router, usePathname } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { colores } from '../tema';

// Las 4 pestañas: a qué ruta van y qué ícono tienen
const PESTANAS = [
  { ruta: '/personas', icono: 'people' },
  { ruta: '/redes', icono: 'share-social' },
  { ruta: '/reporte', icono: 'document-text' },
  { ruta: '/perfil', icono: 'person-circle' },
];

/**
 * Barra de pestañas flotante: una píldora negra abajo de la pantalla.
 * La pestaña activa tiene el círculo blanco.
 */
export function BarraInferior() {
  const rutaActual = usePathname(); // por ejemplo '/personas' o '/personas/5'
  const insets = useSafeAreaInsets();

  // Dentro del detalle o del formulario de una persona (/personas/...) la barra se esconde
  if (rutaActual.startsWith('/personas/')) return null;

  return (
    <View style={[estilos.contenedor, { bottom: insets.bottom + 10 }]}>
      <View style={estilos.barra}>
        {PESTANAS.map((pestana) => {
          const activa = rutaActual.startsWith(pestana.ruta);
          return (
            <Pressable
              key={pestana.ruta}
              onPress={() => router.navigate(pestana.ruta)}
              style={[estilos.boton, activa && estilos.activa]}
            >
              <Ionicons
                name={activa ? pestana.icono : pestana.icono + '-outline'}
                size={23}
                color={activa ? colores.carbon : colores.blanco}
              />
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const estilos = StyleSheet.create({
  contenedor: { position: 'absolute', left: 0, right: 0, alignItems: 'center' },
  barra: { flexDirection: 'row', gap: 6, padding: 6, backgroundColor: colores.carbon, borderRadius: 999 },
  boton: { width: 54, height: 54, borderRadius: 27, alignItems: 'center', justifyContent: 'center' },
  activa: { backgroundColor: colores.blanco },
});
