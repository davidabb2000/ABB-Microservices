import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Texto } from './Texto';
import { Boton } from './Boton';
import { HojaInferior } from './HojaInferior';
import { colores, radios, espacio } from '../tema';
import { iniciarConProveedor, urlRetornoApp } from '../utils/oauth';
import { useSesion } from '../contexto/Sesion';
import { useAviso } from '../contexto/Aviso';

/**
 * Botones "Continuar con Google / Facebook" (OAuth 2.0).
 * Incluye una ayuda con el deep link que debe ir en APP_REDIRECT_URL (Render).
 */
export function AccesoProveedores() {
  const { abrirSesion } = useSesion();
  const avisar = useAviso();
  const [cargando, setCargando] = useState(null);
  const [ayuda, setAyuda] = useState(false);

  const entrar = async (proveedor) => {
    setCargando(proveedor);
    try {
      const resultado = await iniciarConProveedor(proveedor);
      if (resultado.cancelado) {
        avisar('info', '¿No volviste a la app? Revisa la ayuda de abajo.', 'Inicio de sesión cancelado');
        return;
      }
      await abrirSesion(resultado);
      avisar('exito', `Hola, ${resultado.cuenta?.nombre?.split(' ')[0] ?? ''}`.trim(), 'Sesión iniciada');
    } catch (error) {
      avisar('error', error.message, proveedor === 'google' ? 'Google' : 'Facebook');
    } finally {
      setCargando(null);
    }
  };

  return (
    <View style={estilos.contenedor}>
      <View style={estilos.separador}>
        <View style={estilos.linea} />
        <Texto variante="pequeno">o continúa con</Texto>
        <View style={estilos.linea} />
      </View>
      <View style={estilos.fila}>
        <Boton
          titulo="Google"
          icono="logo-google"
          variante="claro"
          cargando={cargando === 'google'}
          deshabilitado={Boolean(cargando)}
          onPress={() => entrar('google')}
          style={estilos.boton}
        />
        <Boton
          titulo="Facebook"
          icono="logo-facebook"
          variante="claro"
          cargando={cargando === 'facebook'}
          deshabilitado={Boolean(cargando)}
          onPress={() => entrar('facebook')}
          style={estilos.boton}
        />
      </View>
      <Pressable onPress={() => setAyuda(true)} hitSlop={8} style={estilos.enlaceAyuda}>
        <Texto variante="pequeno" style={estilos.subrayado}>
          ¿Google o Facebook no te devuelven a la app?
        </Texto>
      </Pressable>

      <HojaInferior
        visible={ayuda}
        onCerrar={() => setAyuda(false)}
        titulo="Volver a la app (deep link)"
        subtitulo="Configuración del backend"
      >
        <Texto variante="cuerpo" color={colores.textoSuave}>
          Después de Google o Facebook, el backend redirige a la dirección guardada en la variable{' '}
          <Texto variante="fuerte">APP_REDIRECT_URL</Texto> de srv-autenticacion en Render. Para que el
          navegador vuelva a esta app, esa variable debe ser exactamente:
        </Texto>
        <View style={estilos.url}>
          <Texto variante="fuerte" selectable>
            {urlRetornoApp()}
          </Texto>
        </View>
        <Texto variante="pequeno">
          En Expo Go la dirección incluye la IP de tu computador: si cambias de red, actualiza la variable.
        </Texto>
      </HojaInferior>
    </View>
  );
}

const estilos = StyleSheet.create({
  contenedor: { gap: espacio.md },
  separador: { flexDirection: 'row', alignItems: 'center', gap: espacio.md },
  linea: { flex: 1, height: 1, backgroundColor: colores.bordeFuerte },
  fila: { flexDirection: 'row', gap: espacio.md },
  boton: { flex: 1, paddingHorizontal: espacio.md },
  enlaceAyuda: { alignSelf: 'center' },
  subrayado: { textDecorationLine: 'underline' },
  url: { backgroundColor: colores.blanco, borderRadius: radios.md, padding: espacio.lg },
});
