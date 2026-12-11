import { useCallback, useState } from 'react';
import { ActivityIndicator, Alert, StyleSheet, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Pantalla } from '../../componentes/Pantalla';
import { Texto } from '../../componentes/Texto';
import { Tarjeta } from '../../componentes/Tarjeta';
import { Avatar } from '../../componentes/Avatar';
import { Boton } from '../../componentes/Boton';
import { BotonCircular } from '../../componentes/BotonCircular';
import { obtenerPerfil } from '../../api/autenticacion';
import { estadoServicio } from '../../api/cliente';
import { useSesion } from '../../contexto/Sesion';
import { useAviso } from '../../contexto/Aviso';
import { urlRetornoApp } from '../../utils/oauth';
import { config } from '../../config';
import { colores } from '../../tema';

const SERVICIOS = [
  { id: 'autenticacion', nombre: 'Autenticación' },
  { id: 'gestion', nombre: 'Gestión de personal' },
  { id: 'reportes', nombre: 'Reportes PDF' },
];

/** Ruta "/perfil": tu cuenta, el estado de los 3 microservicios, el deep link y cerrar sesión. */
export default function Perfil() {
  const { cuenta, cerrarSesion } = useSesion();
  const avisar = useAviso();
  const [perfil, setPerfil] = useState(cuenta); // empieza con lo guardado y luego se actualiza
  const [estados, setEstados] = useState({}); // { autenticacion: { activo, ms }, ... }

  /** Pregunta a cada microservicio si responde (los 3 al mismo tiempo) */
  function revisarServicios() {
    setEstados({});
    for (const servicio of SERVICIOS) {
      estadoServicio(servicio.id).then((estado) => {
        setEstados((anteriores) => ({ ...anteriores, [servicio.id]: estado }));
      });
    }
  }

  // Al entrar a la pestaña: trae el perfil actualizado y revisa los servicios
  useFocusEffect(
    useCallback(() => {
      obtenerPerfil().then(setPerfil).catch(() => {});
      revisarServicios();
    }, [])
  );

  function salir() {
    Alert.alert('¿Cerrar sesión?', 'Se borrará la sesión guardada en este iPhone.', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Cerrar sesión',
        style: 'destructive',
        onPress: async () => {
          await cerrarSesion(); // al no haber sesión, la app vuelve sola a la bienvenida
          avisar('info', 'Sesión cerrada. Vuelve pronto.');
        },
      },
    ]);
  }

  return (
    <Pantalla conBarra>
      <Texto variante="titulo">Perfil</Texto>

      {/* Tu cuenta */}
      <Tarjeta style={estilos.cuenta}>
        <Avatar nombre={perfil?.nombre} tamano={76} oscuro />
        <Texto variante="subtitulo">{perfil?.nombre}</Texto>
        <Texto variante="pequeno">{perfil?.correo}</Texto>
        <View style={estilos.insignias}>
          {perfil?.verificada ? <Texto variante="pequeno" style={estilos.insignia}>Verificada</Texto> : null}
          {(perfil?.metodosIngreso || []).map((metodo) => (
            <Texto key={metodo} variante="pequeno" style={estilos.insignia}>{metodo}</Texto>
          ))}
        </View>
      </Tarjeta>

      {/* Estado de los microservicios */}
      <Tarjeta style={estilos.bloque}>
        <View style={estilos.fila}>
          <View style={estilos.flex}>
            <Texto variante="subtitulo">Microservicios</Texto>
            <Texto variante="pequeno">Desplegados en Render</Texto>
          </View>
          <BotonCircular icono="refresh" tamano={38} onPress={revisarServicios} />
        </View>
        {SERVICIOS.map((servicio) => {
          const estado = estados[servicio.id]; // undefined mientras responde
          return (
            <View key={servicio.id} style={estilos.fila}>
              <View style={estilos.flex}>
                <Texto variante="fuerte">{servicio.nombre}</Texto>
                <Texto variante="pequeno" numberOfLines={1}>{config.api[servicio.id].replace('https://', '')}</Texto>
              </View>
              {!estado ? (
                <ActivityIndicator color={colores.textoSuave} />
              ) : (
                <View style={estilos.fila}>
                  <Ionicons name="ellipse" size={10} color={estado.activo ? colores.exito : colores.error} />
                  <Texto variante="pequeno">{estado.activo ? estado.ms + ' ms' : 'Sin respuesta'}</Texto>
                </View>
              )}
            </View>
          );
        })}
      </Tarjeta>

      {/* Deep link: la dirección que debe estar en APP_REDIRECT_URL de Render */}
      <Tarjeta tono="avellana" style={estilos.bloque}>
        <Texto variante="subtitulo">Deep link de Google y Facebook</Texto>
        <Texto variante="pequeno" color={colores.carbon}>
          En Expo Go debe ser igual a APP_REDIRECT_URL de srv-autenticacion (Render). La app instalada
          (gestionpersonal://auth) ya está permitida en el backend.
        </Texto>
        <Texto variante="fuerte" selectable style={estilos.url}>{urlRetornoApp()}</Texto>
      </Tarjeta>

      <Boton titulo="Cerrar sesión" icono="log-out-outline" variante="peligro" onPress={salir} />
    </Pantalla>
  );
}

const estilos = StyleSheet.create({
  cuenta: { alignItems: 'center', gap: 6, paddingVertical: 24 },
  insignias: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, justifyContent: 'center', marginTop: 6 },
  insignia: { backgroundColor: colores.olivaSuave, color: colores.carbon, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999, overflow: 'hidden' },
  bloque: { gap: 12 },
  fila: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  flex: { flex: 1 },
  url: { backgroundColor: colores.blanco, borderRadius: 16, padding: 14, overflow: 'hidden' },
});
