import { StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { BotonCircular } from './BotonCircular';
import { Texto } from './Texto';
import { espacio } from '../tema';

/** Barra superior: botón atrás (opcional), título centrado y acciones a la derecha. */
export function Encabezado({ titulo, atras = true, derecha, onAtras }) {
  return (
    <View style={estilos.barra}>
      <View style={estilos.lado}>
        {atras ? (
          <BotonCircular
            icono="arrow-back"
            etiqueta="Volver"
            onPress={onAtras || (() => (router.canGoBack() ? router.back() : router.replace('/')))}
          />
        ) : null}
      </View>
      <Texto variante="subtitulo" numberOfLines={1} style={estilos.titulo}>
        {titulo}
      </Texto>
      <View style={[estilos.lado, estilos.derecha]}>{derecha}</View>
    </View>
  );
}

const estilos = StyleSheet.create({
  barra: { flexDirection: 'row', alignItems: 'center', paddingVertical: espacio.sm, gap: espacio.sm },
  lado: { width: 48, flexDirection: 'row' },
  derecha: { justifyContent: 'flex-end', gap: espacio.sm },
  titulo: { flex: 1, textAlign: 'center' },
});
