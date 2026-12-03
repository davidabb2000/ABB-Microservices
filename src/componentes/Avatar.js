import { StyleSheet, View } from 'react-native';
import { Texto } from './Texto';
import { colores } from '../tema';
import { iniciales } from '../utils/formatos';

// Colores que se alternan según el nombre: siempre el mismo color para la misma persona
const COMBINACIONES = [
  { fondo: colores.olivaSuave, texto: colores.olivaOscuro },
  { fondo: colores.avellanaSuave, texto: colores.avellanaOscuro },
  { fondo: '#ECECEC', texto: colores.carbon },
];

function indice(texto = '') {
  let suma = 0;
  for (const c of texto) suma += c.charCodeAt(0);
  return suma % COMBINACIONES.length;
}

/** Círculo con las iniciales de la persona */
export function Avatar({ nombre, tamano = 48, oscuro = false }) {
  const c = oscuro ? { fondo: colores.carbon, texto: colores.oliva } : COMBINACIONES[indice(nombre)];
  return (
    <View style={[estilos.circulo, { width: tamano, height: tamano, borderRadius: tamano / 2, backgroundColor: c.fondo }]}>
      <Texto variante="fuerte" color={c.texto} style={{ fontSize: tamano * 0.34 }}>
        {iniciales(nombre)}
      </Texto>
    </View>
  );
}

const estilos = StyleSheet.create({
  circulo: { alignItems: 'center', justifyContent: 'center' },
});
