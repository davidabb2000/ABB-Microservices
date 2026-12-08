import { KeyboardAvoidingView, ScrollView, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colores } from '../tema';

/**
 * Contenedor de cada pantalla: fondo gris, scroll y márgenes para el notch del iPhone.
 *   <Pantalla> ...contenido... </Pantalla>
 * Props:
 *   conBarra    deja espacio abajo para la barra de pestañas flotante
 *   refrescar   un <RefreshControl> para "deslizar hacia abajo y recargar"
 */
export function Pantalla({ conBarra, refrescar, children }) {
  const insets = useSafeAreaInsets(); // cuánto ocupan el notch (arriba) y la barra de inicio (abajo)

  return (
    <KeyboardAvoidingView behavior="padding" style={estilos.fondo}>
      <ScrollView
        contentContainerStyle={[
          estilos.contenido,
          { paddingTop: insets.top + 8, paddingBottom: insets.bottom + (conBarra ? 110 : 20) },
        ]}
        keyboardShouldPersistTaps="handled"
        refreshControl={refrescar}
      >
        {children}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const estilos = StyleSheet.create({
  fondo: { flex: 1, backgroundColor: colores.fondo },
  contenido: { paddingHorizontal: 20, gap: 16 },
});
