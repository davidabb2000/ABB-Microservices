import { useCallback, useState } from 'react';
import { Pressable, RefreshControl, StyleSheet, View } from 'react-native';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import Animated from 'react-native-reanimated';
import { entrada, aparecer, desaparecer, reacomodo } from '../../../tema/animaciones';
import { Ionicons } from '@expo/vector-icons';
import { Pantalla } from '../../../componentes/Pantalla';
import { Encabezado } from '../../../componentes/Encabezado';
import { Texto } from '../../../componentes/Texto';
import { Tarjeta } from '../../../componentes/Tarjeta';
import { Avatar } from '../../../componentes/Avatar';
import { BotonCircular } from '../../../componentes/BotonCircular';
import { Interruptor } from '../../../componentes/Interruptor';
import { Bloque } from '../../../componentes/Esqueleto';
import { EstadoVacio } from '../../../componentes/EstadoVacio';
import { Confirmacion } from '../../../componentes/Confirmacion';
import { HojaTelefono } from '../../../componentes/HojaTelefono';
import { HojaPerfil } from '../../../componentes/HojaPerfil';
import { ServidorDespertando, useEsperaLarga } from '../../../componentes/ServidorDespertando';
import { volver } from '../../../utils/navegacion';
import { personas, telefonos, perfilesSociales } from '../../../api/gestion';
import { useAviso } from '../../../contexto/Aviso';
import { fechaLegible } from '../../../utils/formatos';
import { iconoRed, iconoTelefono } from '../../../utils/iconos';
import { colores, radios, espacio } from '../../../tema';

// En iOS no se pueden mostrar dos modales a la vez: se cierra la hoja y luego se confirma
const ESPERA_ENTRE_MODALES = 330;

/** Encabezado de cada sección con su contador y el botón "+" */
function Seccion({ titulo, cantidad, onAgregar, etiquetaAgregar, children, orden }) {
  return (
    <Tarjeta orden={orden} style={estilos.seccion}>
      <View style={estilos.seccionCabecera}>
        <Texto variante="subtitulo" style={estilos.flex}>
          {titulo}
        </Texto>
        <View style={estilos.contador}>
          <Texto variante="diminuto" color={colores.carbon}>
            {cantidad}
          </Texto>
        </View>
        <BotonCircular icono="add" verde tamano={36} etiqueta={etiquetaAgregar} onPress={onAgregar} />
      </View>
      {children}
    </Tarjeta>
  );
}

export default function DetallePersona() {
  const { id } = useLocalSearchParams();
  const avisar = useAviso();
  const [persona, setPersona] = useState(null);
  const [error, setError] = useState(null);
  const [refrescando, setRefrescando] = useState(false);
  const [hojaTelefono, setHojaTelefono] = useState({ visible: false, telefono: null });
  const [hojaPerfil, setHojaPerfil] = useState({ visible: false, perfil: null });
  const [confirmacion, setConfirmacion] = useState(null); // { tipo, titulo, mensaje, elemento }
  const [eliminando, setEliminando] = useState(false);
  const esperaLarga = useEsperaLarga(!persona && !error);

  const cargar = useCallback(async () => {
    try {
      setPersona(await personas.obtener(id));
      setError(null);
    } catch (e) {
      setError(e);
    }
  }, [id]);

  useFocusEffect(
    useCallback(() => {
      cargar();
    }, [cargar])
  );

  const refrescar = async () => {
    setRefrescando(true);
    await cargar();
    setRefrescando(false);
  };

  // Cambia "activo" al instante en pantalla y luego lo guarda (si falla, se revierte)
  const cambiarActivo = async (tel, activo) => {
    setPersona((p) => ({ ...p, telefonos: p.telefonos.map((t) => (t.id === tel.id ? { ...t, activo } : t)) }));
    try {
      await telefonos.actualizar(tel.id, { activo });
    } catch (e) {
      setPersona((p) => ({ ...p, telefonos: p.telefonos.map((t) => (t.id === tel.id ? { ...t, activo: !activo } : t)) }));
      avisar('error', e.message, 'No se pudo cambiar el estado');
    }
  };

  const pedirConfirmacion = (datos, cerrarHoja) => {
    cerrarHoja?.();
    setTimeout(() => setConfirmacion(datos), cerrarHoja ? ESPERA_ENTRE_MODALES : 0);
  };

  const confirmarEliminacion = async () => {
    setEliminando(true);
    try {
      const { tipo, elemento } = confirmacion;
      if (tipo === 'persona') {
        await personas.eliminar(persona.id);
        avisar('exito', persona.nombreCompleto, 'Persona eliminada');
        setConfirmacion(null);
        volver();
        return;
      }
      if (tipo === 'telefono') await telefonos.eliminar(elemento.id);
      if (tipo === 'perfil') await perfilesSociales.eliminar(elemento.redSocialId, persona.id);
      avisar('exito', tipo === 'telefono' ? elemento.numero : elemento.redSocial, 'Eliminado');
      setConfirmacion(null);
      cargar();
    } catch (e) {
      avisar('error', e.message, 'No se pudo eliminar');
    } finally {
      setEliminando(false);
    }
  };

  if (error && !persona) {
    return (
      <Pantalla>
        <Encabezado titulo="Detalle" />
        <EstadoVacio
          error
          icono={error.estado === 404 ? 'person-remove-outline' : 'cloud-offline-outline'}
          titulo={error.estado === 404 ? 'Esta persona ya no existe' : 'No pudimos cargar los datos'}
          mensaje={error.message}
          accion={error.estado === 404 ? 'Volver' : 'Reintentar'}
          onAccion={error.estado === 404 ? () => volver() : cargar}
        />
      </Pantalla>
    );
  }

  return (
    <Pantalla
      refrescar={<RefreshControl refreshing={refrescando} onRefresh={refrescar} tintColor={colores.carbon} />}
    >
      <Encabezado
        titulo="Detalle"
        derecha={
          persona ? (
            <BotonCircular
              icono="create-outline"
              etiqueta="Editar persona"
              onPress={() => router.push({ pathname: '/personas/formulario', params: { id: persona.id } })}
            />
          ) : null
        }
      />

      {!persona ? (
        <View style={estilos.cargando}>
          <ServidorDespertando visible={esperaLarga} />
          <Tarjeta style={estilos.heroe}>
            <Bloque ancho={72} alto={72} redondo={36} />
            <Bloque ancho="60%" alto={20} />
            <Bloque ancho="35%" />
          </Tarjeta>
          <Tarjeta>
            <Bloque alto={60} />
          </Tarjeta>
        </View>
      ) : (
        <>
          {/* Tarjeta principal: datos de la persona */}
          <Tarjeta orden={0} style={estilos.heroe}>
            <Avatar nombre={persona.nombreCompleto} tamano={72} />
            <Texto variante="titulo" centro style={estilos.nombre}>
              {persona.nombreCompleto}
            </Texto>
            <View style={estilos.ubicacion}>
              <Ionicons name="location-outline" size={14} color={colores.textoSuave} />
              <Texto variante="pequeno">{persona.ciudad}</Texto>
            </View>
            <View style={estilos.datos}>
              <View style={estilos.dato}>
                <Texto variante="diminuto">EDAD</Texto>
                <View style={estilos.conUnidad}>
                  <Texto variante="gigante">{persona.edad}</Texto>
                  <Texto variante="pequeno">años</Texto>
                </View>
              </View>
              <View style={estilos.divisor} />
              <View style={estilos.dato}>
                <Texto variante="diminuto">NACIMIENTO</Texto>
                <View style={estilos.fecha}>
                  <Ionicons name="calendar-outline" size={16} color={colores.olivaOscuro} />
                  <Texto variante="fuerte">{fechaLegible(persona.fechaNacimiento)}</Texto>
                </View>
              </View>
            </View>
          </Tarjeta>

          {/* Teléfonos */}
          <Seccion
            orden={1}
            titulo="Teléfonos"
            cantidad={persona.telefonos.length}
            etiquetaAgregar="Agregar teléfono"
            onAgregar={() => setHojaTelefono({ visible: true, telefono: null })}
          >
            {persona.telefonos.length === 0 ? (
              <Texto variante="pequeno" style={estilos.sinRegistros}>
                Sin registros
              </Texto>
            ) : (
              persona.telefonos.map((tel) => (
                <Animated.View
                  key={tel.id}
                  entering={aparecer}
                  exiting={desaparecer}
                  layout={reacomodo}
                >
                  <Pressable
                    onPress={() => setHojaTelefono({ visible: true, telefono: tel })}
                    style={({ pressed }) => [estilos.fila, pressed && estilos.filaPresionada]}
                    accessibilityLabel={`Editar teléfono ${tel.numero}`}
                  >
                    <View style={[estilos.iconoFila, !tel.activo && estilos.iconoInactivo]}>
                      <Ionicons
                        name={iconoTelefono[tel.tipo] || 'call-outline'}
                        size={18}
                        color={tel.activo ? colores.olivaOscuro : colores.textoSuave}
                      />
                    </View>
                    <View style={estilos.flex}>
                      <Texto variante="fuerte" color={tel.activo ? colores.texto : colores.textoSuave}>
                        {tel.numero}
                      </Texto>
                      <Texto variante="pequeno">
                        {tel.tipo} · {tel.activo ? 'Activo' : 'Inactivo'}
                      </Texto>
                    </View>
                    <Interruptor
                      valor={tel.activo}
                      onCambiar={(v) => cambiarActivo(tel, v)}
                      etiqueta={`Activar teléfono ${tel.numero}`}
                    />
                  </Pressable>
                </Animated.View>
              ))
            )}
          </Seccion>

          {/* Perfiles sociales */}
          <Seccion
            orden={2}
            titulo="Perfiles sociales"
            cantidad={persona.perfilesSociales.length}
            etiquetaAgregar="Agregar perfil social"
            onAgregar={() => setHojaPerfil({ visible: true, perfil: null })}
          >
            {persona.perfilesSociales.length === 0 ? (
              <Texto variante="pequeno" style={estilos.sinRegistros}>
                Sin registros
              </Texto>
            ) : (
              persona.perfilesSociales.map((perfil) => (
                <Animated.View
                  key={perfil.redSocialId}
                  entering={aparecer}
                  exiting={desaparecer}
                  layout={reacomodo}
                >
                  <Pressable
                    onPress={() => setHojaPerfil({ visible: true, perfil })}
                    style={({ pressed }) => [estilos.fila, pressed && estilos.filaPresionada]}
                    accessibilityLabel={`Perfil en ${perfil.redSocial}`}
                  >
                    <View style={[estilos.iconoFila, estilos.iconoCalido]}>
                      <Ionicons name={iconoRed(perfil.redSocial)} size={18} color={colores.avellanaOscuro} />
                    </View>
                    <View style={estilos.flex}>
                      <Texto variante="fuerte">{perfil.redSocial}</Texto>
                      <Texto variante="pequeno" numberOfLines={1}>
                        {perfil.urlPerfil.replace(/^https?:\/\/(www\.)?/, '')}
                      </Texto>
                    </View>
                    <Ionicons name="chevron-forward" size={18} color={colores.textoTenue} />
                  </Pressable>
                </Animated.View>
              ))
            )}
          </Seccion>

          <Animated.View entering={entrada(3)}>
            <Pressable
              onPress={() =>
                pedirConfirmacion({
                  tipo: 'persona',
                  titulo: '¿Eliminar persona?',
                  mensaje: `${persona.nombreCompleto} dejará de aparecer en la lista y en el reporte (borrado lógico).`,
                })
              }
              style={estilos.eliminar}
              accessibilityRole="button"
            >
              <Ionicons name="trash-outline" size={17} color={colores.error} />
              <Texto variante="fuerte" color={colores.error}>
                Eliminar persona
              </Texto>
            </Pressable>
          </Animated.View>

          <HojaTelefono
            visible={hojaTelefono.visible}
            usuarioId={persona.id}
            telefono={hojaTelefono.telefono}
            onCerrar={() => setHojaTelefono((h) => ({ ...h, visible: false }))}
            onGuardado={() => {
              setHojaTelefono((h) => ({ ...h, visible: false }));
              cargar();
            }}
            onEliminar={() =>
              pedirConfirmacion(
                {
                  tipo: 'telefono',
                  elemento: hojaTelefono.telefono,
                  titulo: '¿Eliminar teléfono?',
                  mensaje: `Se eliminará el número ${hojaTelefono.telefono?.numero}.`,
                },
                () => setHojaTelefono((h) => ({ ...h, visible: false }))
              )
            }
          />
          <HojaPerfil
            visible={hojaPerfil.visible}
            usuarioId={persona.id}
            perfil={hojaPerfil.perfil}
            redesUsadas={persona.perfilesSociales.map((p) => p.redSocialId)}
            onCerrar={() => setHojaPerfil((h) => ({ ...h, visible: false }))}
            onGuardado={() => {
              setHojaPerfil((h) => ({ ...h, visible: false }));
              cargar();
            }}
            onEliminar={() =>
              pedirConfirmacion(
                {
                  tipo: 'perfil',
                  elemento: hojaPerfil.perfil,
                  titulo: '¿Eliminar perfil?',
                  mensaje: `Se quitará el perfil de ${hojaPerfil.perfil?.redSocial}.`,
                },
                () => setHojaPerfil((h) => ({ ...h, visible: false }))
              )
            }
          />
          <Confirmacion
            visible={Boolean(confirmacion)}
            titulo={confirmacion?.titulo}
            mensaje={confirmacion?.mensaje}
            cargando={eliminando}
            onConfirmar={confirmarEliminacion}
            onCerrar={() => setConfirmacion(null)}
          />
        </>
      )}
    </Pantalla>
  );
}

const estilos = StyleSheet.create({
  flex: { flex: 1 },
  cargando: { gap: espacio.lg },
  heroe: { alignItems: 'center', gap: espacio.sm, paddingVertical: espacio.xl },
  nombre: { marginTop: espacio.sm },
  ubicacion: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  datos: {
    flexDirection: 'row',
    alignSelf: 'stretch',
    marginTop: espacio.lg,
    backgroundColor: colores.fondo,
    borderRadius: radios.md,
    padding: espacio.lg,
  },
  dato: { flex: 1, gap: 4 },
  divisor: { width: 1, backgroundColor: colores.bordeFuerte, marginHorizontal: espacio.lg },
  conUnidad: { flexDirection: 'row', alignItems: 'flex-end', gap: 4 },
  fecha: { flexDirection: 'row', alignItems: 'center', gap: 6, flex: 1 },
  seccion: { gap: espacio.sm },
  seccionCabecera: { flexDirection: 'row', alignItems: 'center', gap: espacio.sm, marginBottom: espacio.xs },
  contador: {
    minWidth: 26,
    height: 26,
    borderRadius: 13,
    paddingHorizontal: 8,
    backgroundColor: colores.fondo,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sinRegistros: { fontStyle: 'italic', paddingVertical: espacio.sm },
  fila: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: espacio.md,
    paddingVertical: espacio.sm,
    paddingHorizontal: espacio.xs,
    borderRadius: radios.md,
  },
  filaPresionada: { backgroundColor: colores.fondo },
  iconoFila: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colores.olivaSuave,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconoInactivo: { backgroundColor: colores.fondo },
  iconoCalido: { backgroundColor: colores.avellanaSuave },
  eliminar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: espacio.lg,
  },
});
