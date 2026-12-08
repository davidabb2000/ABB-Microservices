import { StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Texto } from './Texto';
import { Boton } from './Boton';
import { colores } from '../tema';

/**
 * Mensaje cuando no hay datos o algo falló, con un botón opcional.
 *   <EstadoVacio icono="search" titulo="Sin resultados" mensaje="Prueba con otro nombre" />
 *   <EstadoVacio titulo="Error" mensaje={error} accion="Reintentar" onAccion={cargar} />
 */
export function EstadoVacio({ icono = 'people-outline', titulo, mensaje, accion, onAccion }) {
  return (
    <View style={estilos.contenedor}>
      <View style={estilos.icono}>
        <Ionicons name={icono} size={30} color={colores.olivaOscuro} />
      </View>
      <Texto variante="subtitulo" centro>
        {titulo}
      </Texto>
      {mensaje ? <Texto variante="pequeno" centro>{mensaje}</Texto> : null}
      {accion ? <Boton titulo={accion} onPress={onAccion} style={estilos.boton} /> : null}
    </View>
  );
}

const estilos = StyleSheet.create({
  contenedor: { alignItems: 'center', paddingVertical: 28, gap: 8 },
  icono: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: colores.olivaSuave,
    alignItems: 'center',
    justifyContent: 'center',
  },
  boton: { marginTop: 12, alignSelf: 'stretch' },
});
