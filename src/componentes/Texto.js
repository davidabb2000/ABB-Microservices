import { Text } from 'react-native';
import { tipografia } from '../tema';

/**
 * Texto con la fuente Sora y un estilo del tema.
 *   <Texto variante="titulo">Hola</Texto>
 * Variantes: gigante, numero, titulo, subtitulo, cuerpo, fuerte, pequeno, boton
 * Props opcionales: color, centro (centrar el texto), style y cualquier prop de <Text>.
 */
export function Texto({ variante = 'cuerpo', color, centro, style, children, ...otras }) {
  const estilo = [tipografia[variante], color && { color }, centro && { textAlign: 'center' }, style];
  return (
    <Text style={estilo} {...otras}>
      {children}
    </Text>
  );
}
