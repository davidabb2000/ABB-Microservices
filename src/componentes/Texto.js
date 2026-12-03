import { Text } from 'react-native';
import { tipografia } from '../tema';

/**
 * Texto con la fuente Sora y los estilos del tema.
 * <Texto variante="titulo">Hola</Texto>
 * variantes: gigante, numero, titulo, subtitulo, cuerpo, fuerte, pequeno, diminuto, boton
 */
export function Texto({ variante = 'cuerpo', color, centro, style, children, ...props }) {
  return (
    <Text
      style={[tipografia[variante], color && { color }, centro && { textAlign: 'center' }, style]}
      {...props}
    >
      {children}
    </Text>
  );
}
