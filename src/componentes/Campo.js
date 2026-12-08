import { useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Texto } from './Texto';
import { colores, fuentes } from '../tema';

/**
 * Campo de texto con etiqueta, ícono y mensaje de error.
 *   <Campo etiqueta="Correo" icono="mail-outline" value={correo} onChangeText={setCorreo} error={errores.correo} />
 * Props propias:
 *   etiqueta  texto arriba del campo
 *   icono     ícono de Ionicons a la izquierda
 *   error     mensaje en rojo debajo (y borde rojo)
 *   ayuda     texto gris debajo cuando no hay error
 *   secreto   para contraseñas: oculta el texto y agrega el botón del ojo
 * Las demás props (value, onChangeText, placeholder, keyboardType...) pasan directo al TextInput.
 */
export function Campo({ etiqueta, icono, error, ayuda, secreto, ...otras }) {
  const [enfocado, setEnfocado] = useState(false); // true mientras el cursor está en el campo
  const [oculto, setOculto] = useState(true); // para mostrar u ocultar la contraseña

  // Color del borde: rojo si hay error, negro si está enfocado, blanco si no
  let colorBorde = colores.blanco;
  if (enfocado) colorBorde = colores.carbon;
  if (error) colorBorde = colores.error;

  return (
    <View style={estilos.contenedor}>
      {etiqueta ? <Texto variante="pequeno">{etiqueta}</Texto> : null}

      <View style={[estilos.caja, { borderColor: colorBorde }]}>
        {icono ? <Ionicons name={icono} size={19} color={colores.textoSuave} /> : null}
        <TextInput
          style={estilos.entrada}
          placeholderTextColor="#B5B5B5"
          secureTextEntry={secreto && oculto}
          onFocus={() => setEnfocado(true)}
          onBlur={() => setEnfocado(false)}
          {...otras}
        />
        {secreto ? (
          <Pressable onPress={() => setOculto(!oculto)} hitSlop={10}>
            <Ionicons name={oculto ? 'eye-outline' : 'eye-off-outline'} size={20} color={colores.textoSuave} />
          </Pressable>
        ) : null}
      </View>

      {error ? <Texto variante="pequeno" color={colores.error}>{error}</Texto> : null}
      {!error && ayuda ? <Texto variante="pequeno">{ayuda}</Texto> : null}
    </View>
  );
}

const estilos = StyleSheet.create({
  contenedor: { gap: 6 },
  caja: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colores.blanco,
    borderRadius: 18,
    borderWidth: 1.5,
    paddingHorizontal: 16,
    minHeight: 54,
  },
  entrada: { flex: 1, fontFamily: fuentes.regular, fontSize: 15, color: colores.carbon, paddingVertical: 14 },
});
