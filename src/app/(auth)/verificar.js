import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Pantalla } from '../../componentes/Pantalla';
import { Encabezado } from '../../componentes/Encabezado';
import { Texto } from '../../componentes/Texto';
import { Boton } from '../../componentes/Boton';
import { CampoCodigo } from '../../componentes/CampoCodigo';
import { verificar, reenviarCodigo } from '../../api/autenticacion';
import { useAviso } from '../../contexto/Aviso';
import { colores } from '../../tema';

/** Ruta "/verificar?correo=...": escribir el código de 6 dígitos que llegó al correo. */
export default function Verificar() {
  const { correo } = useLocalSearchParams();
  const avisar = useAviso();
  const [codigo, setCodigo] = useState('');
  const [error, setError] = useState(null);
  const [enviando, setEnviando] = useState(false);
  const [segundos, setSegundos] = useState(60); // espera antes de poder pedir otro código

  // Cuenta regresiva: cada segundo resta 1 hasta llegar a 0
  useEffect(() => {
    if (segundos === 0) return;
    const temporizador = setTimeout(() => setSegundos(segundos - 1), 1000);
    return () => clearTimeout(temporizador);
  }, [segundos]);

  async function confirmar(valor) {
    setEnviando(true);
    setError(null);
    try {
      await verificar(correo, valor);
      avisar('exito', 'Correo verificado. Ya puedes iniciar sesión.');
      router.replace({ pathname: '/login', params: { correo } });
    } catch (e) {
      setError(e.message); // por ejemplo "Código incorrecto. Te quedan 4 intentos"
      setCodigo('');
    }
    setEnviando(false);
  }

  // Al escribir el sexto dígito se verifica solo
  function cambiarCodigo(valor) {
    setCodigo(valor);
    setError(null);
    if (valor.length === 6) confirmar(valor);
  }

  async function reenviar() {
    try {
      await reenviarCodigo(correo);
      setSegundos(60);
      setCodigo('');
      avisar('exito', 'Te enviamos un código nuevo. El anterior ya no sirve.');
    } catch (e) {
      avisar('error', e.message);
    }
  }

  return (
    <Pantalla>
      <Encabezado titulo="" />
      <View style={estilos.cabecera}>
        <View style={estilos.sobre}>
          <Ionicons name="mail-open-outline" size={30} color={colores.carbon} />
        </View>
        <Texto variante="titulo" centro>Revisa tu correo</Texto>
        <Texto variante="cuerpo" color={colores.textoSuave} centro>
          Enviamos un código de 6 dígitos a{'\n'}
          <Texto variante="fuerte">{correo}</Texto>
        </Texto>
      </View>

      <CampoCodigo valor={codigo} onCambiar={cambiarCodigo} error={Boolean(error)} />
      <Texto variante="pequeno" centro color={error ? colores.error : colores.textoSuave}>
        {error || 'Vence en 15 minutos y tienes 5 intentos.'}
      </Texto>

      <Boton titulo="Verificar" flecha cargando={enviando} onPress={() => confirmar(codigo)} />

      <View style={estilos.reenvio}>
        <Texto variante="pequeno">¿No te llegó? Revisa spam o</Texto>
        {segundos > 0 ? (
          <Texto variante="pequeno">reenvía en {segundos} s</Texto>
        ) : (
          <Pressable onPress={reenviar}>
            <Texto variante="fuerte">reenvía el código</Texto>
          </Pressable>
        )}
      </View>
    </Pantalla>
  );
}

const estilos = StyleSheet.create({
  cabecera: { alignItems: 'center', gap: 10, marginTop: 8 },
  sobre: { width: 72, height: 72, borderRadius: 36, backgroundColor: colores.oliva, alignItems: 'center', justifyContent: 'center' },
  reenvio: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 4 },
});
