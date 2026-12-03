import { useCallback, useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import Animated from 'react-native-reanimated';
import { entrada, aparecer } from '../../tema/animaciones';
import { Ionicons } from '@expo/vector-icons';
import { Pantalla } from '../../componentes/Pantalla';
import { Texto } from '../../componentes/Texto';
import { Tarjeta } from '../../componentes/Tarjeta';
import { Avatar } from '../../componentes/Avatar';
import { Boton } from '../../componentes/Boton';
import { BotonCircular } from '../../componentes/BotonCircular';
import { Confirmacion } from '../../componentes/Confirmacion';
import { estadoServicio } from '../../api/cliente';
import { useSesion } from '../../contexto/Sesion';
import { useAviso } from '../../contexto/Aviso';
import { urlRetornoApp } from '../../utils/oauth';
import { config } from '../../config';
import { colores, radios, espacio } from '../../tema';

const SERVICIOS = [
  { id: 'autenticacion', nombre: 'Autenticación', icono: 'shield-checkmark-outline' },
  { id: 'gestion', nombre: 'Gestión de personal', icono: 'people-outline' },
  { id: 'reportes', nombre: 'Reportes PDF', icono: 'document-text-outline' },
];

const METODOS = {
  correo: { icono: 'mail-outline', texto: 'Correo' },
  google: { icono: 'logo-google', texto: 'Google' },
  facebook: { icono: 'logo-facebook', texto: 'Facebook' },
};

export default function Perfil() {
  const { cuenta, cerrarSesion, refrescarPerfil } = useSesion();
  const avisar = useAviso();
  const [estados, setEstados] = useState({});
  const [revisando, setRevisando] = useState(false);
  const [confirmarSalida, setConfirmarSalida] = useState(false);

  /** Hace GET / a los 3 microservicios y muestra si responden (y cuánto tardan) */
  const revisarServicios = useCallback(async () => {
    setRevisando(true);
    setEstados({});
    await Promise.all(
      SERVICIOS.map(async (s) => {
        const r = await estadoServicio(s.id);
        setEstados((e) => ({ ...e, [s.id]: r }));
      })
    );
    setRevisando(false);
  }, []);

  useFocusEffect(
    useCallback(() => {
      refrescarPerfil().catch(() => {});
      revisarServicios();
    }, [refrescarPerfil, revisarServicios])
  );

  return (
    <Pantalla conBarra>
      <Animated.View entering={entrada()}>
        <Texto variante="titulo" style={estilos.titulo}>
          Perfil
        </Texto>
      </Animated.View>

      <Tarjeta orden={1} style={estilos.cuenta}>
        <Avatar nombre={cuenta?.nombre || 'Usuario'} tamano={76} oscuro />
        <Texto variante="subtitulo" centro style={estilos.nombre}>
          {cuenta?.nombre || 'Mi cuenta'}
        </Texto>
        <Texto variante="pequeno" centro>
          {cuenta?.correo}
        </Texto>
        <View style={estilos.insignias}>
          {cuenta?.verificada ? (
            <View style={[estilos.insignia, estilos.verificada]}>
              <Ionicons name="checkmark-circle" size={14} color={colores.carbon} />
              <Texto variante="diminuto" color={colores.carbon}>
                Verificada
              </Texto>
            </View>
          ) : null}
          {(cuenta?.metodosIngreso ?? []).map((m) => (
            <View key={m} style={estilos.insignia}>
              <Ionicons name={METODOS[m]?.icono || 'key-outline'} size={13} color={colores.carbon} />
              <Texto variante="diminuto" color={colores.carbon}>
                {METODOS[m]?.texto || m}
              </Texto>
            </View>
          ))}
        </View>
      </Tarjeta>

      <Tarjeta orden={2} style={estilos.bloque}>
        <View style={estilos.cabeceraBloque}>
          <View style={estilos.flex}>
            <Texto variante="subtitulo">Microservicios</Texto>
            <Texto variante="pequeno">Desplegados en Render</Texto>
          </View>
          <BotonCircular icono="refresh" tamano={38} etiqueta="Revisar servicios" onPress={revisarServicios} style={estilos.gris} />
        </View>
        {SERVICIOS.map((s) => {
          const estado = estados[s.id];
          return (
            <View key={s.id} style={estilos.servicio}>
              <View style={estilos.iconoServicio}>
                <Ionicons name={s.icono} size={18} color={colores.carbon} />
              </View>
              <View style={estilos.flex}>
                <Texto variante="fuerte">{s.nombre}</Texto>
                <Texto variante="pequeno" numberOfLines={1}>
                  {config.api[s.id].replace('https://', '')}
                </Texto>
              </View>
              {!estado ? (
                revisando ? <ActivityIndicator size="small" color={colores.textoSuave} /> : null
              ) : (
                <Animated.View entering={aparecer} style={estilos.estado}>
                  <View style={[estilos.punto, { backgroundColor: estado.activo ? colores.exito : colores.error }]} />
                  <Texto variante="diminuto">{estado.activo ? `${estado.ms} ms` : 'Sin respuesta'}</Texto>
                </Animated.View>
              )}
            </View>
          );
        })}
      </Tarjeta>

      <Tarjeta orden={3} tono="avellana" style={estilos.bloque}>
        <Texto variante="subtitulo">Deep link de OAuth</Texto>
        <Texto variante="pequeno" color={colores.carbon}>
          Google y Facebook vuelven a la app con esta dirección. Debe estar en APP_REDIRECT_URL de srv-autenticacion
          (Render):
        </Texto>
        <View style={estilos.url}>
          <Texto variante="fuerte" selectable>
            {urlRetornoApp()}
          </Texto>
        </View>
      </Tarjeta>

      <Boton titulo="Cerrar sesión" icono="log-out-outline" variante="peligro" onPress={() => setConfirmarSalida(true)} />

      <Confirmacion
        visible={confirmarSalida}
        titulo="¿Cerrar sesión?"
        mensaje="Se borrará el token guardado en este iPhone."
        textoConfirmar="Cerrar sesión"
        onCerrar={() => setConfirmarSalida(false)}
        onConfirmar={async () => {
          setConfirmarSalida(false);
          await cerrarSesion();
          avisar('info', 'Vuelve pronto.', 'Sesión cerrada');
        }}
      />
    </Pantalla>
  );
}

const estilos = StyleSheet.create({
  flex: { flex: 1 },
  titulo: { marginTop: espacio.sm },
  cuenta: { alignItems: 'center', gap: 4, paddingVertical: espacio.xl },
  nombre: { marginTop: espacio.md },
  insignias: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 6, marginTop: espacio.md },
  insignia: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: radios.pildora,
    backgroundColor: colores.fondo,
  },
  verificada: { backgroundColor: colores.oliva },
  bloque: { gap: espacio.md },
  cabeceraBloque: { flexDirection: 'row', alignItems: 'center', gap: espacio.md },
  gris: { backgroundColor: colores.fondo },
  servicio: { flexDirection: 'row', alignItems: 'center', gap: espacio.md },
  iconoServicio: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: colores.olivaSuave,
    alignItems: 'center',
    justifyContent: 'center',
  },
  estado: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  punto: { width: 9, height: 9, borderRadius: 5 },
  url: { backgroundColor: colores.blanco, borderRadius: radios.md, padding: espacio.md },
});
