import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Pantalla } from '../../componentes/Pantalla';
import { Encabezado } from '../../componentes/Encabezado';
import { Texto } from '../../componentes/Texto';
import { Campo } from '../../componentes/Campo';
import { Boton } from '../../componentes/Boton';
import { AccesoProveedores } from '../../componentes/AccesoProveedores';
import { iniciarSesion } from '../../api/autenticacion';
import { useSesion } from '../../contexto/Sesion';
import { useAviso } from '../../contexto/Aviso';
import { validarCorreo } from '../../utils/validaciones';
import { colores } from '../../tema';

/** Ruta "/login": iniciar sesión con correo y contraseña (o con Google/Facebook). */
export default function Login() {
  const parametros = useLocalSearchParams(); // puede traer ?correo=... desde la verificación
  const { abrirSesion } = useSesion();
  const avisar = useAviso();
  const [correo, setCorreo] = useState(parametros.correo || '');
  const [password, setPassword] = useState('');
  const [errores, setErrores] = useState({}); // { correo: 'mensaje', password: 'mensaje' }
  const [enviando, setEnviando] = useState(false);

  async function entrar() {
    // 1. Validar antes de enviar
    const nuevosErrores = {
      correo: validarCorreo(correo),
      password: password ? null : 'Escribe tu contraseña',
    };
    setErrores(nuevosErrores);
    if (nuevosErrores.correo || nuevosErrores.password) return;

    // 2. Enviar al backend
    setEnviando(true);
    try {
      const respuesta = await iniciarSesion(correo.trim(), password);
      await abrirSesion(respuesta); // al haber sesión, la app pasa sola a la lista de personas
      avisar('exito', 'Hola, ' + respuesta.cuenta.nombre);
    } catch (e) {
      // 3. Mostrar el error según lo que respondió el backend
      if (e.estado === 403) {
        // 403 = la cuenta existe pero no ha verificado el correo
        avisar('info', 'Primero verifica tu correo con el código de 6 dígitos.');
        router.push({ pathname: '/verificar', params: { correo: correo.trim().toLowerCase() } });
      } else if (e.estado === 401) {
        setErrores({ password: e.message }); // 401 = correo o contraseña incorrectos
      } else if (e.tieneDetalles) {
        setErrores(e.porCampo);
      } else {
        avisar('error', e.message);
      }
    }
    setEnviando(false);
  }

  return (
    <Pantalla>
      <Encabezado titulo="" />
      <Texto variante="titulo">Bienvenido{'\n'}de nuevo</Texto>
      <Texto variante="cuerpo" color={colores.textoSuave}>
        Inicia sesión para gestionar tu equipo.
      </Texto>

      <Campo
        etiqueta="Correo"
        icono="mail-outline"
        placeholder="tucorreo@ejemplo.com"
        value={correo}
        onChangeText={setCorreo}
        error={errores.correo}
        keyboardType="email-address"
        autoCapitalize="none"
        autoComplete="email"
      />
      <Campo
        etiqueta="Contraseña"
        icono="lock-closed-outline"
        placeholder="Tu contraseña"
        value={password}
        onChangeText={setPassword}
        error={errores.password}
        secreto
        autoComplete="current-password"
      />
      {enviando ? <Texto variante="pequeno">Si tarda, el servidor se está despertando (hasta 1 minuto).</Texto> : null}
      <Boton titulo="Iniciar sesión" flecha cargando={enviando} onPress={entrar} />

      <AccesoProveedores />

      <View style={estilos.pie}>
        <Texto variante="pequeno">¿No tienes cuenta?</Texto>
        <Pressable onPress={() => router.replace('/registro')}>
          <Texto variante="fuerte">Regístrate</Texto>
        </Pressable>
      </View>
    </Pantalla>
  );
}

const estilos = StyleSheet.create({
  pie: { flexDirection: 'row', justifyContent: 'center', gap: 6, marginTop: 8 },
});
