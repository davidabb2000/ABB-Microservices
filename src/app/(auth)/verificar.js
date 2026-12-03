import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import Animated from 'react-native-reanimated';
import { entrada, aparecer } from '../../tema/animaciones';
import { Ionicons } from '@expo/vector-icons';
import { Pantalla } from '../../componentes/Pantalla';
import { Encabezado } from '../../componentes/Encabezado';
import { Texto } from '../../componentes/Texto';
import { Boton } from '../../componentes/Boton';
import { CampoCodigo } from '../../componentes/CampoCodigo';
import { ServidorDespertando, useEsperaLarga } from '../../componentes/ServidorDespertando';
import { verificar, reenviarCodigo, iniciarSesion } from '../../api/autenticacion';
import { useSesion } from '../../contexto/Sesion';
import { useAviso } from '../../contexto/Aviso';
import { colores, espacio } from '../../tema';

const ESPERA_REENVIO = 60; // segundos antes de poder pedir otro código

export default function Verificar() {
  const { correo = '' } = useLocalSearchParams();
  const { abrirSesion, credencialesPendientes } = useSesion();
  const avisar = useAviso();
  const [codigo, setCodigo] = useState('');
  const [error, setError] = useState(null);
  const [enviando, setEnviando] = useState(false);
  const [reenviando, setReenviando] = useState(false);
  const [segundos, setSegundos] = useState(ESPERA_REENVIO);
  const esperaLarga = useEsperaLarga(enviando);
  const campo = useRef(null);

  // Cuenta regresiva para el botón de reenviar
  useEffect(() => {
    if (segundos <= 0) return undefined;
    const t = setTimeout(() => setSegundos((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [segundos]);

  const confirmar = async (valor = codigo) => {
    if (valor.length !== 6 || enviando) return;
    setEnviando(true);
    setError(null);
    try {
      await verificar({ correo, codigo: valor });
      const pendientes = credencialesPendientes.current;
      if (pendientes?.correo === correo) {
        // Venía del registro: entra directo sin volver a escribir la contraseña
        const sesion = await iniciarSesion(pendientes);
        await abrirSesion(sesion);
        avisar('exito', 'Tu correo quedó verificado.', '¡Listo!');
      } else {
        avisar('exito', 'Ya puedes iniciar sesión.', 'Cuenta verificada');
        router.replace({ pathname: '/login', params: { correo } });
      }
    } catch (e) {
      setError(e.message);
      setCodigo('');
      campo.current?.temblar();
    } finally {
      setEnviando(false);
    }
  };

  const reenviar = async () => {
    setReenviando(true);
    try {
      await reenviarCodigo(correo);
      setSegundos(ESPERA_REENVIO);
      setCodigo('');
      setError(null);
      avisar('exito', 'El código anterior ya no sirve.', 'Código reenviado');
      campo.current?.enfocar();
    } catch (e) {
      avisar('error', e.message, 'No se pudo reenviar');
    } finally {
      setReenviando(false);
    }
  };

  return (
    <Pantalla>
      <Encabezado titulo="" />
      <Animated.View entering={entrada()} style={estilos.cabecera}>
        <View style={estilos.sobre}>
          <Ionicons name="mail-open-outline" size={30} color={colores.carbon} />
        </View>
        <Texto variante="titulo" centro>
          Revisa tu correo
        </Texto>
        <Texto variante="cuerpo" color={colores.textoSuave} centro>
          Enviamos un código de 6 dígitos a{'\n'}
          <Texto variante="fuerte">{correo}</Texto>
        </Texto>
      </Animated.View>

      <Animated.View entering={entrada(1)} style={estilos.bloque}>
        <CampoCodigo
          ref={campo}
          valor={codigo}
          onCambiar={(v) => {
            setCodigo(v);
            if (error) setError(null);
          }}
          onCompleto={confirmar}
          error={Boolean(error)}
        />
        {error ? (
          <Animated.View entering={aparecer} style={estilos.error}>
            <Ionicons name="alert-circle" size={15} color={colores.error} />
            <Texto variante="pequeno" color={colores.error} style={estilos.textoError}>
              {error}
            </Texto>
          </Animated.View>
        ) : (
          <Texto variante="pequeno" centro>
            Vence en 15 minutos y tienes 5 intentos.
          </Texto>
        )}
        <ServidorDespertando visible={esperaLarga} />
        <Boton
          titulo="Verificar"
          flecha
          cargando={enviando}
          deshabilitado={codigo.length !== 6}
          onPress={() => confirmar()}
        />
      </Animated.View>

      <View style={estilos.reenvio}>
        <Texto variante="pequeno">¿No te llegó? Revisa spam o</Texto>
        {segundos > 0 ? (
          <Texto variante="fuerte" color={colores.textoSuave} style={estilos.enlace}>
            reenvía en {segundos}s
          </Texto>
        ) : (
          <Pressable onPress={reenviar} disabled={reenviando} hitSlop={8}>
            <Texto variante="fuerte" style={[estilos.enlace, estilos.subrayado]}>
              {reenviando ? 'enviando…' : 'reenvía el código'}
            </Texto>
          </Pressable>
        )}
      </View>
    </Pantalla>
  );
}

const estilos = StyleSheet.create({
  cabecera: { alignItems: 'center', gap: espacio.sm, marginTop: espacio.lg },
  sobre: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: colores.oliva,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: espacio.sm,
  },
  bloque: { gap: espacio.lg, marginTop: espacio.md },
  error: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  textoError: { flexShrink: 1, textAlign: 'center' },
  reenvio: { flexDirection: 'row', justifyContent: 'center', flexWrap: 'wrap', gap: 5 },
  enlace: { fontSize: 13 },
  subrayado: { textDecorationLine: 'underline' },
});
