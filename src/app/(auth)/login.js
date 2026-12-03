import { useRef, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import Animated from 'react-native-reanimated';
import { entrada } from '../../tema/animaciones';
import { Pantalla } from '../../componentes/Pantalla';
import { Encabezado } from '../../componentes/Encabezado';
import { Texto } from '../../componentes/Texto';
import { Campo } from '../../componentes/Campo';
import { Boton } from '../../componentes/Boton';
import { AccesoProveedores } from '../../componentes/AccesoProveedores';
import { ServidorDespertando, useEsperaLarga } from '../../componentes/ServidorDespertando';
import { iniciarSesion } from '../../api/autenticacion';
import { useSesion } from '../../contexto/Sesion';
import { useAviso } from '../../contexto/Aviso';
import { validarCorreo } from '../../utils/validaciones';
import { colores, espacio } from '../../tema';

export default function Login() {
  const params = useLocalSearchParams();
  const { abrirSesion, credencialesPendientes } = useSesion();
  const avisar = useAviso();
  const [correo, setCorreo] = useState(typeof params.correo === 'string' ? params.correo : '');
  const [password, setPassword] = useState('');
  const [errores, setErrores] = useState({});
  const [enviando, setEnviando] = useState(false);
  const esperaLarga = useEsperaLarga(enviando);
  const campoPassword = useRef(null);

  const entrar = async () => {
    const nuevos = {
      correo: validarCorreo(correo),
      password: password ? null : 'Escribe tu contraseña',
    };
    setErrores(nuevos);
    if (nuevos.correo || nuevos.password) return;

    setEnviando(true);
    try {
      const sesion = await iniciarSesion({ correo: correo.trim(), password });
      await abrirSesion(sesion);
      avisar('exito', `Hola, ${sesion.cuenta?.nombre?.split(' ')[0] ?? ''}`.trim(), 'Sesión iniciada');
    } catch (error) {
      if (error.estado === 403) {
        // Contraseña correcta pero la cuenta no está verificada: se pide el código
        credencialesPendientes.current = { correo: correo.trim().toLowerCase(), password };
        avisar('info', 'Te falta verificar tu correo con el código de 6 dígitos.', 'Cuenta sin verificar');
        router.push({ pathname: '/verificar', params: { correo: correo.trim().toLowerCase() } });
      } else if (error.estado === 401) {
        setErrores({ password: error.message });
      } else if (error.detalles.length) {
        setErrores(error.porCampo);
      } else {
        avisar('error', error.message, 'No se pudo iniciar sesión');
      }
    } finally {
      setEnviando(false);
    }
  };

  return (
    <Pantalla>
      <Encabezado titulo="" />
      <Animated.View entering={entrada()}>
        <Texto variante="titulo">Bienvenido{'\n'}de nuevo</Texto>
        <Texto variante="cuerpo" color={colores.textoSuave} style={estilos.bajada}>
          Inicia sesión para gestionar tu equipo.
        </Texto>
      </Animated.View>

      <Animated.View entering={entrada(1)} style={estilos.formulario}>
        <Campo
          etiqueta="Correo"
          icono="mail-outline"
          placeholder="tucorreo@ejemplo.com"
          value={correo}
          onChangeText={(t) => {
            setCorreo(t);
            if (errores.correo) setErrores((e) => ({ ...e, correo: null }));
          }}
          error={errores.correo}
          keyboardType="email-address"
          autoCapitalize="none"
          autoComplete="email"
          textContentType="username"
          returnKeyType="next"
          onSubmitEditing={() => campoPassword.current?.focus()}
        />
        <Campo
          ref={campoPassword}
          etiqueta="Contraseña"
          icono="lock-closed-outline"
          placeholder="Tu contraseña"
          value={password}
          onChangeText={(t) => {
            setPassword(t);
            if (errores.password) setErrores((e) => ({ ...e, password: null }));
          }}
          error={errores.password}
          secreto
          autoComplete="current-password"
          textContentType="password"
          returnKeyType="go"
          onSubmitEditing={entrar}
        />
        <ServidorDespertando visible={esperaLarga} />
        <Boton titulo="Iniciar sesión" flecha cargando={enviando} onPress={entrar} />
      </Animated.View>

      <Animated.View entering={entrada(2)}>
        <AccesoProveedores />
      </Animated.View>

      <View style={estilos.pie}>
        <Texto variante="pequeno">¿No tienes cuenta?</Texto>
        <Pressable onPress={() => router.replace('/registro')} hitSlop={8}>
          <Texto variante="fuerte" style={estilos.enlace}>
            Regístrate
          </Texto>
        </Pressable>
      </View>
    </Pantalla>
  );
}

const estilos = StyleSheet.create({
  bajada: { marginTop: espacio.sm },
  formulario: { gap: espacio.md },
  pie: { flexDirection: 'row', justifyContent: 'center', gap: 6, marginTop: espacio.sm },
  enlace: { fontSize: 13, textDecorationLine: 'underline' },
});
