import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Pantalla } from '../../componentes/Pantalla';
import { Encabezado } from '../../componentes/Encabezado';
import { Texto } from '../../componentes/Texto';
import { Campo } from '../../componentes/Campo';
import { Boton } from '../../componentes/Boton';
import { AccesoProveedores } from '../../componentes/AccesoProveedores';
import { registrar } from '../../api/autenticacion';
import { useAviso } from '../../contexto/Aviso';
import { reglasPassword, validarCorreo, validarPassword, validarTexto } from '../../utils/validaciones';
import { colores } from '../../tema';

/** Ruta "/registro": crear una cuenta con nombre, correo y contraseña. */
export default function Registro() {
  const avisar = useAviso();
  const [nombre, setNombre] = useState('');
  const [correo, setCorreo] = useState('');
  const [password, setPassword] = useState('');
  const [errores, setErrores] = useState({});
  const [enviando, setEnviando] = useState(false);

  async function crearCuenta() {
    // 1. Validar los 3 campos
    const nuevosErrores = {
      nombre: validarTexto(nombre, 'El nombre', 100),
      correo: validarCorreo(correo),
      password: validarPassword(password),
    };
    setErrores(nuevosErrores);
    if (nuevosErrores.nombre || nuevosErrores.correo || nuevosErrores.password) return;

    // 2. Crear la cuenta. El backend envía el código de 6 dígitos al correo.
    setEnviando(true);
    try {
      const correoLimpio = correo.trim().toLowerCase();
      const respuesta = await registrar(correoLimpio, password, nombre.trim());
      if (respuesta.correoEnviado) {
        avisar('exito', 'Cuenta creada. Te enviamos un código a tu correo.');
      } else {
        avisar('info', 'Cuenta creada, pero no se pudo enviar el correo. Pide que lo reenvíen.');
      }
      // 3. Pasar a la pantalla del código, llevando el correo en la dirección
      router.replace({ pathname: '/verificar', params: { correo: correoLimpio } });
    } catch (e) {
      if (e.estado === 409) setErrores({ correo: 'Ya existe una cuenta con este correo' });
      else if (e.tieneDetalles) setErrores(e.porCampo);
      else avisar('error', e.message);
    }
    setEnviando(false);
  }

  return (
    <Pantalla>
      <Encabezado titulo="" />
      <Texto variante="titulo">Crea tu cuenta</Texto>
      <Texto variante="cuerpo" color={colores.textoSuave}>
        Te enviaremos un código a tu correo para verificarla.
      </Texto>

      <Campo etiqueta="Nombre" icono="person-outline" placeholder="¿Cómo te llamas?" value={nombre} onChangeText={setNombre} error={errores.nombre} />
      <Campo
        etiqueta="Correo"
        icono="mail-outline"
        placeholder="tucorreo@ejemplo.com"
        value={correo}
        onChangeText={setCorreo}
        error={errores.correo}
        keyboardType="email-address"
        autoCapitalize="none"
      />
      <Campo
        etiqueta="Contraseña"
        icono="lock-closed-outline"
        placeholder="Crea una contraseña segura"
        value={password}
        onChangeText={setPassword}
        error={errores.password}
        secreto
        textContentType="newPassword"
      />

      {/* Requisitos de la contraseña: se marcan en verde a medida que se cumplen */}
      <View style={estilos.requisitos}>
        {reglasPassword.map((regla) => {
          const cumple = regla.cumple(password);
          return (
            <View key={regla.texto} style={[estilos.requisito, cumple && estilos.cumple]}>
              <Ionicons name={cumple ? 'checkmark' : 'ellipse-outline'} size={12} color={colores.carbon} />
              <Texto variante="pequeno" color={colores.carbon}>
                {regla.texto}
              </Texto>
            </View>
          );
        })}
      </View>

      <Boton titulo="Crear cuenta" flecha cargando={enviando} onPress={crearCuenta} />

      <AccesoProveedores />

      <View style={estilos.pie}>
        <Texto variante="pequeno">¿Ya tienes cuenta?</Texto>
        <Pressable onPress={() => router.replace('/login')}>
          <Texto variante="fuerte">Inicia sesión</Texto>
        </Pressable>
      </View>
    </Pantalla>
  );
}

const estilos = StyleSheet.create({
  requisitos: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  requisito: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: colores.blanco,
  },
  cumple: { backgroundColor: colores.oliva },
  pie: { flexDirection: 'row', justifyContent: 'center', gap: 6, marginTop: 8 },
});
