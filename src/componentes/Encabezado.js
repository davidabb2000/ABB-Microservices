import { StyleSheet, View } from 'react-native';
import { BotonCircular } from './BotonCircular';
import { Texto } from './Texto';
import { volver } from '../utils/navegacion';

/**
 * Barra de arriba: botón para volver, título centrado y (opcional) un botón a la derecha.
 *   <Encabezado titulo="Detalle" derecha={<BotonCircular icono="create-outline" ... />} />
 */
export function Encabezado({ titulo, derecha }) {
  return (
    <View style={estilos.barra}>
      <View style={estilos.lado}>
        <BotonCircular icono="arrow-back" onPress={volver} />
      </View>
      <Texto variante="subtitulo" centro numberOfLines={1} style={estilos.titulo}>
        {titulo}
      </Texto>
      <View style={estilos.lado}>{derecha}</View>
    </View>
  );
}

const estilos = StyleSheet.create({
  barra: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  lado: { width: 48, alignItems: 'center' },
  titulo: { flex: 1 },
});
