import { StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { aparecer } from '../tema/animaciones';
import { Ionicons } from '@expo/vector-icons';
import { Texto } from './Texto';
import { Boton } from './Boton';
import { colores, espacio } from '../tema';

/** Mensaje amable cuando no hay datos o algo falló, con una acción opcional. */
export function EstadoVacio({ icono = 'people-outline', titulo, mensaje, accion, onAccion, error = false }) {
  return (
    <Animated.View entering={aparecer} style={estilos.contenedor}>
      <View style={[estilos.icono, error && { backgroundColor: colores.errorSuave }]}>
        <Ionicons name={icono} size={30} color={error ? colores.error : colores.olivaOscuro} />
      </View>
      <Texto variante="subtitulo" centro>
        {titulo}
      </Texto>
      {mensaje ? (
        <Texto variante="pequeno" centro style={estilos.mensaje}>
          {mensaje}
        </Texto>
      ) : null}
      {accion ? <Boton titulo={accion} onPress={onAccion} variante="oscuro" style={estilos.boton} /> : null}
    </Animated.View>
  );
}

const estilos = StyleSheet.create({
  contenedor: { alignItems: 'center', paddingVertical: espacio.xxl, paddingHorizontal: espacio.xl, gap: espacio.sm },
  icono: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: colores.olivaSuave,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: espacio.sm,
  },
  mensaje: { maxWidth: 280 },
  boton: { marginTop: espacio.md, alignSelf: 'stretch' },
});
