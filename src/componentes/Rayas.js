import { StyleSheet, View } from 'react-native';

/**
 * Textura de rayas diagonales muy sutiles (detalle característico del diseño).
 * Se pone dentro de una tarjeta con overflow: 'hidden'.
 */
export function Rayas({ color = 'rgba(255,255,255,0.06)', separacion = 22, grosor = 9 }) {
  const lineas = Array.from({ length: 28 });
  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, estilos.recorte]}>
      <View style={estilos.giro}>
        {lineas.map((_, i) => (
          <View
            key={i}
            style={{ position: 'absolute', top: -400, bottom: -400, left: i * separacion, width: grosor, backgroundColor: color }}
          />
        ))}
      </View>
    </View>
  );
}

const estilos = StyleSheet.create({
  // Recorta las rayas aquí para que la tarjeta no "crezca" por dentro (en web se podía desplazar)
  recorte: { overflow: 'hidden' },
  giro: { position: 'absolute', top: 0, bottom: 0, left: -120, right: -120, transform: [{ rotate: '35deg' }] },
});
