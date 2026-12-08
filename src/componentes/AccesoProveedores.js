import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Texto } from './Texto';
import { Boton } from './Boton';
import { iniciarConProveedor } from '../utils/oauth';
import { useSesion } from '../contexto/Sesion';
import { useAviso } from '../contexto/Aviso';
import { colores } from '../tema';

/** Botones "Google" y "Facebook" de las pantallas de login y registro. */
export function AccesoProveedores() {
  const { abrirSesion } = useSesion();
  const avisar = useAviso();
  const [cargando, setCargando] = useState(null); // 'google', 'facebook' o null

  async function entrar(proveedor) {
    setCargando(proveedor);
    try {
      const respuesta = await iniciarConProveedor(proveedor);
      if (respuesta) {
        await abrirSesion(respuesta); // al haber sesión, la app pasa sola a la lista de personas
        avisar('exito', 'Hola, ' + respuesta.cuenta.nombre);
      } else {
        avisar('info', 'Inicio de sesión cancelado');
      }
    } catch (e) {
      avisar('error', e.message);
    }
    setCargando(null);
  }

  return (
    <View style={estilos.contenedor}>
      <View style={estilos.separador}>
        <View style={estilos.linea} />
        <Texto variante="pequeno">o continúa con</Texto>
        <View style={estilos.linea} />
      </View>
      <View style={estilos.fila}>
        <Boton titulo="Google" icono="logo-google" variante="claro" cargando={cargando === 'google'} onPress={() => entrar('google')} style={estilos.mitad} />
        <Boton titulo="Facebook" icono="logo-facebook" variante="claro" cargando={cargando === 'facebook'} onPress={() => entrar('facebook')} style={estilos.mitad} />
      </View>
    </View>
  );
}

const estilos = StyleSheet.create({
  contenedor: { gap: 12 },
  separador: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  linea: { flex: 1, height: 1, backgroundColor: colores.borde },
  fila: { flexDirection: 'row', gap: 12 },
  mitad: { flex: 1 },
});
