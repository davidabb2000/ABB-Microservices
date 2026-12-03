import { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import Animated, { FadeOut } from 'react-native-reanimated';
import { aparecer, hojaEntrada, hojaSalida } from '../tema/animaciones';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Texto } from './Texto';
import { BotonCircular } from './BotonCircular';
import { colores, radios, espacio } from '../tema';

const DURACION_SALIDA = 260;

/**
 * Hoja que sube desde abajo (bottom sheet) para formularios cortos y confirmaciones.
 * Se mantiene montada un momento al cerrar para que se vea la animación de salida.
 */
export function HojaInferior({ visible, onCerrar, titulo, subtitulo, children }) {
  const [montada, setMontada] = useState(visible);
  const insets = useSafeAreaInsets();

  useEffect(() => {
    if (visible) {
      setMontada(true);
      return undefined;
    }
    const t = setTimeout(() => setMontada(false), DURACION_SALIDA);
    return () => clearTimeout(t);
  }, [visible]);

  return (
    <Modal visible={montada} transparent animationType="none" onRequestClose={onCerrar} statusBarTranslucent>
      {visible ? (
        <Animated.View entering={aparecer} exiting={FadeOut.duration(DURACION_SALIDA)} style={estilos.velo}>
          <Pressable style={StyleSheet.absoluteFill} onPress={onCerrar} accessibilityLabel="Cerrar" />
        </Animated.View>
      ) : null}
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={estilos.contenedor}
        pointerEvents="box-none"
      >
        {visible ? (
          <Animated.View
            entering={hojaEntrada}
            exiting={hojaSalida}
            style={[estilos.hoja, { paddingBottom: insets.bottom + espacio.lg }]}
          >
            <View style={estilos.agarradera} />
            <View style={estilos.cabecera}>
              <View style={estilos.titulos}>
                <Texto variante="subtitulo">{titulo}</Texto>
                {subtitulo ? <Texto variante="pequeno">{subtitulo}</Texto> : null}
              </View>
              <BotonCircular icono="close" onPress={onCerrar} tamano={38} etiqueta="Cerrar" style={estilos.cerrar} />
            </View>
            <ScrollView keyboardShouldPersistTaps="handled" bounces={false} contentContainerStyle={estilos.cuerpo}>
              {children}
            </ScrollView>
          </Animated.View>
        ) : null}
      </KeyboardAvoidingView>
    </Modal>
  );
}

const estilos = StyleSheet.create({
  velo: { ...StyleSheet.absoluteFillObject, backgroundColor: colores.velo },
  contenedor: { flex: 1, justifyContent: 'flex-end' },
  hoja: {
    backgroundColor: colores.fondo,
    borderTopLeftRadius: radios.xl,
    borderTopRightRadius: radios.xl,
    paddingHorizontal: espacio.xl,
    paddingTop: espacio.sm,
    maxHeight: '88%',
  },
  agarradera: {
    alignSelf: 'center',
    width: 40,
    height: 5,
    borderRadius: 3,
    backgroundColor: colores.bordeFuerte,
    marginBottom: espacio.md,
  },
  cabecera: { flexDirection: 'row', alignItems: 'center', marginBottom: espacio.lg },
  titulos: { flex: 1, gap: 2 },
  cerrar: { backgroundColor: colores.blanco },
  cuerpo: { gap: espacio.md },
});
