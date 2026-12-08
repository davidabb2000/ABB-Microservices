import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { Texto } from './Texto';
import { colores } from '../tema';

/**
 * Indicador de carga con una nota: los servicios gratis de Render se "duermen"
 * y la primera petición puede tardar hasta un minuto.
 */
export function Cargando() {
  return (
    <View style={estilos.contenedor}>
      <ActivityIndicator size="large" color={colores.carbon} />
      <Texto variante="pequeno" centro>
        Cargando… Si tarda, el servidor de Render se está despertando (hasta 1 minuto).
      </Texto>
    </View>
  );
}

const estilos = StyleSheet.create({
  contenedor: { alignItems: 'center', gap: 12, paddingVertical: 40, paddingHorizontal: 20 },
});
