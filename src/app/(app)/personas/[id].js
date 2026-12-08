import { useCallback, useState } from 'react';
import { Alert, Pressable, RefreshControl, StyleSheet, Switch, View } from 'react-native';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Pantalla } from '../../../componentes/Pantalla';
import { Encabezado } from '../../../componentes/Encabezado';
import { Texto } from '../../../componentes/Texto';
import { Tarjeta } from '../../../componentes/Tarjeta';
import { Avatar } from '../../../componentes/Avatar';
import { BotonCircular } from '../../../componentes/BotonCircular';
import { Cargando } from '../../../componentes/Cargando';
import { EstadoVacio } from '../../../componentes/EstadoVacio';
import { HojaTelefono } from '../../../componentes/HojaTelefono';
import { HojaPerfil } from '../../../componentes/HojaPerfil';
import { personas, telefonos } from '../../../api/gestion';
import { useAviso } from '../../../contexto/Aviso';
import { volver } from '../../../utils/navegacion';
import { fechaLegible } from '../../../utils/formatos';
import { iconoRed, iconoTelefono } from '../../../utils/iconos';
import { colores } from '../../../tema';

/**
 * Ruta "/personas/5": detalle de una persona con sus teléfonos y perfiles sociales.
 * [id] en el nombre del archivo significa que esa parte de la ruta es un parámetro.
 */
export default function DetallePersona() {
  const { id } = useLocalSearchParams(); // el 5 de /personas/5
  const avisar = useAviso();
  const [persona, setPersona] = useState(null);
  const [error, setError] = useState(null);
  const [refrescando, setRefrescando] = useState(false);

  // Hojas abiertas. telefono/perfil = el que se edita, o null si es nuevo
  const [hojaTelefono, setHojaTelefono] = useState({ visible: false, telefono: null });
  const [hojaPerfil, setHojaPerfil] = useState({ visible: false, perfil: null });

  async function cargar() {
    try {
      setPersona(await personas.obtener(id));
      setError(null);
    } catch (e) {
      setError(e.message);
    }
  }

  useFocusEffect(
    useCallback(() => {
      cargar();
    }, [id])
  );

  async function refrescar() {
    setRefrescando(true);
    await cargar();
    setRefrescando(false);
  }

  /** El interruptor de un teléfono: lo activa o desactiva y recarga */
  async function cambiarActivo(telefono, activo) {
    try {
      await telefonos.actualizar(telefono.id, { activo });
      cargar();
    } catch (e) {
      avisar('error', e.message);
    }
  }

  /** Borrado lógico: la persona deja de aparecer, pero sigue en la base de datos */
  function eliminarPersona() {
    Alert.alert('¿Eliminar persona?', persona.nombreCompleto + ' dejará de aparecer en la lista y en el reporte.', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Eliminar',
        style: 'destructive',
        onPress: async () => {
          try {
            await personas.eliminar(persona.id);
            avisar('exito', 'Persona eliminada');
            volver();
          } catch (e) {
            avisar('error', e.message);
          }
        },
      },
    ]);
  }

  /** Se llama cuando una hoja guardó o eliminó algo: cierra las hojas y recarga */
  function alTerminarHoja() {
    cerrarHojas();
    cargar();
  }

  /** Cierra las hojas. "...hoja" copia lo demás para que el título no cambie mientras se desvanece */
  function cerrarHojas() {
    setHojaTelefono({ ...hojaTelefono, visible: false });
    setHojaPerfil({ ...hojaPerfil, visible: false });
  }

  if (error && !persona) {
    return (
      <Pantalla>
        <Encabezado titulo="Detalle" />
        <EstadoVacio icono="cloud-offline-outline" titulo="No pudimos cargar los datos" mensaje={error} accion="Reintentar" onAccion={cargar} />
      </Pantalla>
    );
  }

  if (!persona) {
    return (
      <Pantalla>
        <Encabezado titulo="Detalle" />
        <Cargando />
      </Pantalla>
    );
  }

  return (
    <Pantalla refrescar={<RefreshControl refreshing={refrescando} onRefresh={refrescar} />}>
      <Encabezado
        titulo="Detalle"
        derecha={
          <BotonCircular
            icono="create-outline"
            onPress={() => router.push({ pathname: '/personas/formulario', params: { id: persona.id } })}
          />
        }
      />

      {/* Datos principales */}
      <Tarjeta style={estilos.principal}>
        <Avatar nombre={persona.nombreCompleto} tamano={72} />
        <Texto variante="titulo" centro>{persona.nombreCompleto}</Texto>
        <Texto variante="pequeno">{persona.ciudad}</Texto>
        <View style={estilos.datos}>
          <View style={estilos.dato}>
            <Texto variante="pequeno">Edad</Texto>
            <Texto variante="gigante">{persona.edad}</Texto>
          </View>
          <View style={estilos.dato}>
            <Texto variante="pequeno">Nacimiento</Texto>
            <Texto variante="fuerte">{fechaLegible(persona.fechaNacimiento)}</Texto>
          </View>
        </View>
      </Tarjeta>

      {/* Teléfonos */}
      <Tarjeta style={estilos.seccion}>
        <View style={estilos.cabeceraSeccion}>
          <Texto variante="subtitulo" style={estilos.flex}>Teléfonos ({persona.telefonos.length})</Texto>
          <BotonCircular icono="add" verde tamano={36} onPress={() => setHojaTelefono({ visible: true, telefono: null })} />
        </View>
        {persona.telefonos.length === 0 ? <Texto variante="pequeno">Sin registros</Texto> : null}
        {persona.telefonos.map((tel) => (
          <Pressable key={tel.id} style={estilos.fila} onPress={() => setHojaTelefono({ visible: true, telefono: tel })}>
            <Ionicons name={iconoTelefono[tel.tipo]} size={20} color={tel.activo ? colores.olivaOscuro : colores.textoSuave} />
            <View style={estilos.flex}>
              <Texto variante="fuerte" color={tel.activo ? colores.carbon : colores.textoSuave}>{tel.numero}</Texto>
              <Texto variante="pequeno">{tel.tipo} · {tel.activo ? 'Activo' : 'Inactivo'}</Texto>
            </View>
            <Switch value={tel.activo} onValueChange={(valor) => cambiarActivo(tel, valor)} trackColor={{ true: colores.oliva }} />
          </Pressable>
        ))}
      </Tarjeta>

      {/* Perfiles sociales */}
      <Tarjeta style={estilos.seccion}>
        <View style={estilos.cabeceraSeccion}>
          <Texto variante="subtitulo" style={estilos.flex}>Perfiles sociales ({persona.perfilesSociales.length})</Texto>
          <BotonCircular icono="add" verde tamano={36} onPress={() => setHojaPerfil({ visible: true, perfil: null })} />
        </View>
        {persona.perfilesSociales.length === 0 ? <Texto variante="pequeno">Sin registros</Texto> : null}
        {persona.perfilesSociales.map((perfil) => (
          <Pressable key={perfil.redSocialId} style={estilos.fila} onPress={() => setHojaPerfil({ visible: true, perfil })}>
            <Ionicons name={iconoRed(perfil.redSocial)} size={20} color={colores.avellanaOscuro} />
            <View style={estilos.flex}>
              <Texto variante="fuerte">{perfil.redSocial}</Texto>
              <Texto variante="pequeno" numberOfLines={1}>{perfil.urlPerfil}</Texto>
            </View>
            <Ionicons name="chevron-forward" size={18} color={colores.textoSuave} />
          </Pressable>
        ))}
      </Tarjeta>

      <Pressable style={estilos.eliminar} onPress={eliminarPersona}>
        <Ionicons name="trash-outline" size={17} color={colores.error} />
        <Texto variante="fuerte" color={colores.error}>Eliminar persona</Texto>
      </Pressable>

      {/* Hojas (formularios que aparecen desde abajo) */}
      <HojaTelefono
        visible={hojaTelefono.visible}
        usuarioId={persona.id}
        telefono={hojaTelefono.telefono}
        onCerrar={cerrarHojas}
        onListo={alTerminarHoja}
      />
      <HojaPerfil
        visible={hojaPerfil.visible}
        usuarioId={persona.id}
        perfil={hojaPerfil.perfil}
        redesUsadas={persona.perfilesSociales.map((p) => p.redSocialId)}
        onCerrar={cerrarHojas}
        onListo={alTerminarHoja}
      />
    </Pantalla>
  );
}

const estilos = StyleSheet.create({
  flex: { flex: 1 },
  principal: { alignItems: 'center', gap: 6, paddingVertical: 24 },
  datos: { flexDirection: 'row', gap: 12, marginTop: 12, alignSelf: 'stretch' },
  dato: { flex: 1, alignItems: 'center', backgroundColor: colores.fondo, borderRadius: 18, padding: 12 },
  seccion: { gap: 12 },
  cabeceraSeccion: { flexDirection: 'row', alignItems: 'center' },
  fila: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 6 },
  eliminar: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 8, padding: 12 },
});
