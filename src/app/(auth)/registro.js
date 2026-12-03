import { useRef, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import Animated from 'react-native-reanimated';
import { entrada, aparecer } from '../../tema/animaciones';
import { Ionicons } from '@expo/vector-icons';
import { Pantalla } from '../../componentes/Pantalla';
import { Encabezado } from '../../componentes/Encabezado';
import { Texto } from '../../componentes/Texto';
import { Campo } from '../../componentes/Campo';
import { Boton } from '../../componentes/Boton';
import { AccesoProveedores } from '../../componentes/AccesoProveedores';
import { ServidorDespertando, useEsperaLarga } from '../../componentes/ServidorDespertando';
import { registrar } from '../../api/autenticacion';
import { useSesion } from '../../contexto/Sesion';
import { useAviso } from '../../contexto/Aviso';
import { reglasPassword, validarCorreo, validarPassword, validarTexto } from '../../utils/validaciones';
import { colores, radios, espacio } from '../../tema';

/** Lista de requisitos de la contraseña que se van marcando mientras escribes */
function RequisitosPassword({ password }) {
  return (
    <View style={estilos.requisitos}>
      {reglasPassword.map((regla) => {
        const cumple = regla.cumple(password);
        return (
          <View key={regla.id} style={[estilos.requisito, cumple && estilos.requisitoOk]}>
            {cumple ? (
              <Animated.View entering={aparecer}>
                <Ionicons name="checkmark" size={13} color={colores.carbon} />
              </Animated.View>
            ) : (
              <View style={estilos.puntito} />
            )}
            <Texto variante="diminuto" color={cumple ? colores.carbon : colores.textoSuave}>
              {regla.texto}
            </Texto>
          </View>
        );
      })}
    </View>
  );
}

export default function Registro() {
  const { credencialesPendientes } = useSesion();
  const avisar = useAviso();
  const [datos, setDatos] = useState({ nombre: '', correo: '', password: '' });
  const [errores, setErrores] = useState({});
  const [enviando, setEnviando] = useState(false);
  const esperaLarga = useEsperaLarga(enviando);
  const campoCorreo = useRef(null);
  const campoPassword = useRef(null);

  const cambiar = (campo) => (valor) => {
    setDatos((d) => ({ ...d, [campo]: valor }));
    if (errores[campo]) setErrores((e) => ({ ...e, [campo]: null }));
  };

  const crearCuenta = async () => {
    const nuevos = {
      nombre: validarTexto(datos.nombre, 'El nombre', 100),
      correo: validarCorreo(datos.correo),
      password: validarPassword(datos.password),
    };
    setErrores(nuevos);
    if (Object.values(nuevos).some(Boolean)) return;

    setEnviando(true);
    try {
      const correo = datos.correo.trim().toLowerCase();
      const respuesta = await registrar({ correo, password: datos.password, nombre: datos.nombre.trim() });
      // Se recuerdan solo en memoria para entrar automáticamente al verificar
      credencialesPendientes.current = { correo, password: datos.password };
      if (respuesta.correoEnviado) {
        avisar('exito', 'Te enviamos un código de 6 dígitos.', 'Cuenta creada');
      } else {
        avisar('info', 'No pudimos enviar el correo. Pide que te lo reenviemos.', 'Cuenta creada');
      }
      router.replace({ pathname: '/verificar', params: { correo } });
    } catch (error) {
      if (error.estado === 409) {
        setErrores({ correo: 'Ya existe una cuenta con este correo' });
      } else if (error.detalles.length) {
        setErrores(error.porCampo);
      } else {
        avisar('error', error.message, 'No se pudo crear la cuenta');
      }
    } finally {
      setEnviando(false);
    }
  };

  return (
    <Pantalla>
      <Encabezado titulo="" />
      <Animated.View entering={entrada()}>
        <Texto variante="titulo">Crea tu cuenta</Texto>
        <Texto variante="cuerpo" color={colores.textoSuave} style={estilos.bajada}>
          Te enviaremos un código a tu correo para verificarla.
        </Texto>
      </Animated.View>

      <Animated.View entering={entrada(1)} style={estilos.formulario}>
        <Campo
          etiqueta="Nombre"
          icono="person-outline"
          placeholder="¿Cómo te llamas?"
          value={datos.nombre}
          onChangeText={cambiar('nombre')}
          error={errores.nombre}
          autoComplete="name"
          textContentType="name"
          returnKeyType="next"
          onSubmitEditing={() => campoCorreo.current?.focus()}
        />
        <Campo
          ref={campoCorreo}
          etiqueta="Correo"
          icono="mail-outline"
          placeholder="tucorreo@ejemplo.com"
          value={datos.correo}
          onChangeText={cambiar('correo')}
          error={errores.correo}
          keyboardType="email-address"
          autoCapitalize="none"
          autoComplete="email"
          textContentType="emailAddress"
          returnKeyType="next"
          onSubmitEditing={() => campoPassword.current?.focus()}
        />
        <Campo
          ref={campoPassword}
          etiqueta="Contraseña"
          icono="lock-closed-outline"
          placeholder="Crea una contraseña segura"
          value={datos.password}
          onChangeText={cambiar('password')}
          error={errores.password}
          secreto
          autoComplete="new-password"
          textContentType="newPassword"
          returnKeyType="go"
          onSubmitEditing={crearCuenta}
        />
        <RequisitosPassword password={datos.password} />
        <ServidorDespertando visible={esperaLarga} />
        <Boton titulo="Crear cuenta" flecha cargando={enviando} onPress={crearCuenta} />
      </Animated.View>

      <Animated.View entering={entrada(2)}>
        <AccesoProveedores />
      </Animated.View>

      <View style={estilos.pie}>
        <Texto variante="pequeno">¿Ya tienes cuenta?</Texto>
        <Pressable onPress={() => router.replace('/login')} hitSlop={8}>
          <Texto variante="fuerte" style={estilos.enlace}>
            Inicia sesión
          </Texto>
        </Pressable>
      </View>
    </Pantalla>
  );
}

const estilos = StyleSheet.create({
  bajada: { marginTop: espacio.sm },
  formulario: { gap: espacio.md },
  requisitos: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  requisito: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: radios.pildora,
    backgroundColor: colores.blanco,
  },
  requisitoOk: { backgroundColor: colores.oliva },
  puntito: { width: 6, height: 6, borderRadius: 3, backgroundColor: colores.textoTenue, marginHorizontal: 3 },
  pie: { flexDirection: 'row', justifyContent: 'center', gap: 6, marginTop: espacio.sm },
  enlace: { fontSize: 13, textDecorationLine: 'underline' },
});
