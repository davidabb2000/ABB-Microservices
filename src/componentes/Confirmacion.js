import { StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { HojaInferior } from './HojaInferior';
import { Boton } from './Boton';
import { Texto } from './Texto';
import { colores } from '../tema';

/** Pregunta antes de una acción destructiva (eliminar). */
export function Confirmacion({ visible, titulo, mensaje, textoConfirmar = 'Eliminar', cargando, onConfirmar, onCerrar }) {
  return (
    <HojaInferior visible={visible} onCerrar={onCerrar} titulo={titulo}>
      <View style={estilos.icono}>
        <Ionicons name="trash-outline" size={26} color={colores.error} />
      </View>
      <Texto variante="cuerpo" color={colores.textoSuave} centro>
        {mensaje}
      </Texto>
      <View style={estilos.botones}>
        <Boton titulo="Cancelar" variante="claro" onPress={onCerrar} style={estilos.boton} />
        <Boton titulo={textoConfirmar} variante="peligro" onPress={onConfirmar} cargando={cargando} style={estilos.boton} />
      </View>
    </HojaInferior>
  );
}

const estilos = StyleSheet.create({
  icono: {
    alignSelf: 'center',
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: colores.errorSuave,
    alignItems: 'center',
    justifyContent: 'center',
  },
  botones: { flexDirection: 'row', gap: 10, marginTop: 8 },
  boton: { flex: 1 },
});
