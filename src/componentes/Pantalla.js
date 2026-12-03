import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colores, espacio } from '../tema';

/**
 * Contenedor base de cada pantalla: fondo gris, márgenes seguros (notch y barra
 * de inicio del iPhone) y, si `desplazable`, scroll que se acomoda al teclado.
 */
export function Pantalla({ children, desplazable = true, conBarra = false, refrescar, style }) {
  const insets = useSafeAreaInsets();
  // Espacio extra abajo para que la barra flotante no tape el contenido
  const abajo = insets.bottom + (conBarra ? 110 : espacio.xl);

  if (!desplazable) {
    return <View style={[estilos.fondo, { paddingTop: insets.top, paddingBottom: abajo }, style]}>{children}</View>;
  }

  return (
    <KeyboardAvoidingView style={estilos.fondo} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView
        contentContainerStyle={[estilos.contenido, { paddingTop: insets.top + espacio.sm, paddingBottom: abajo }, style]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        refreshControl={refrescar}
      >
        {children}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const estilos = StyleSheet.create({
  fondo: { flex: 1, backgroundColor: colores.fondo },
  contenido: { paddingHorizontal: espacio.xl, gap: espacio.lg },
});
