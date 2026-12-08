import { KeyboardAvoidingView, Modal, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Texto } from './Texto';
import { BotonCircular } from './BotonCircular';
import { colores } from '../tema';

/**
 * Hoja que aparece desde abajo, encima de la pantalla (para formularios cortos).
 *   <HojaInferior visible={abierta} onCerrar={() => setAbierta(false)} titulo="Nuevo teléfono">
 *     ...campos y botones...
 *   </HojaInferior>
 * Usa el Modal de React Native. Se cierra al tocar la X o el fondo oscuro.
 */
export function HojaInferior({ visible, onCerrar, titulo, subtitulo, children }) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCerrar}>
      {/* behavior="padding" sube la hoja cuando aparece el teclado */}
      <KeyboardAvoidingView behavior="padding" style={estilos.fondoOscuro}>
        {/* Tocar la parte oscura de arriba cierra la hoja */}
        <Pressable style={estilos.areaCerrar} onPress={onCerrar} />

        <View style={estilos.hoja}>
          <View style={estilos.cabecera}>
            <View style={estilos.titulos}>
              <Texto variante="subtitulo">{titulo}</Texto>
              {subtitulo ? <Texto variante="pequeno">{subtitulo}</Texto> : null}
            </View>
            <BotonCircular icono="close" tamano={38} onPress={onCerrar} />
          </View>
          <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={estilos.cuerpo}>
            {children}
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const estilos = StyleSheet.create({
  fondoOscuro: { flex: 1, backgroundColor: 'rgba(20, 20, 20, 0.45)' },
  areaCerrar: { flex: 1 },
  hoja: {
    backgroundColor: colores.fondo,
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 40,
    maxHeight: '88%',
  },
  cabecera: { flexDirection: 'row', alignItems: 'center', marginBottom: 16 },
  titulos: { flex: 1, gap: 2 },
  cuerpo: { gap: 12 },
});
