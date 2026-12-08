import { StyleSheet, TextInput, View } from 'react-native';
import { Texto } from './Texto';
import { colores } from '../tema';

/**
 * Seis casillas para el código de verificación del correo.
 * Truco: hay UN solo TextInput invisible que recibe lo que escribes,
 * y las 6 casillas solo muestran cada dígito. Así iOS puede sugerir
 * el código del correo encima del teclado.
 *   <CampoCodigo valor={codigo} onCambiar={setCodigo} error={Boolean(error)} />
 */
export function CampoCodigo({ valor, onCambiar, error }) {
  const casillas = [0, 1, 2, 3, 4, 5];

  return (
    <View>
      <View style={estilos.fila}>
        {casillas.map((i) => {
          const digito = valor[i]; // undefined si todavía no se escribe
          const activa = i === valor.length; // la siguiente casilla por llenar
          let colorBorde = colores.blanco;
          if (activa) colorBorde = colores.carbon;
          if (error) colorBorde = colores.error;
          return (
            <View key={i} style={[estilos.casilla, { borderColor: colorBorde }, digito && estilos.llena]}>
              <Texto variante="numero">{digito || ''}</Texto>
            </View>
          );
        })}
      </View>

      {/* TextInput invisible encima de las casillas: al tocarlas se abre el teclado */}
      <TextInput
        value={valor}
        onChangeText={(texto) => onCambiar(texto.replace(/\D/g, '').slice(0, 6))}
        keyboardType="number-pad"
        textContentType="oneTimeCode"
        autoComplete="one-time-code"
        maxLength={6}
        autoFocus
        caretHidden
        style={estilos.invisible}
      />
    </View>
  );
}

const estilos = StyleSheet.create({
  fila: { flexDirection: 'row', justifyContent: 'center', gap: 8 },
  casilla: {
    width: 48,
    height: 58,
    borderRadius: 16,
    backgroundColor: colores.blanco,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  llena: { backgroundColor: colores.olivaSuave },
  invisible: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, opacity: 0 },
});
