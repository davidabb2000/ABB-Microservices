import { useCallback, useEffect, useState } from 'react';
import { RefreshControl, StyleSheet, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import Animated from 'react-native-reanimated';
import { entrada, desaparecer, reacomodo } from '../../tema/animaciones';
import { Ionicons } from '@expo/vector-icons';
import { Pantalla } from '../../componentes/Pantalla';
import { Texto } from '../../componentes/Texto';
import { Tarjeta } from '../../componentes/Tarjeta';
import { BotonCircular } from '../../componentes/BotonCircular';
import { HojaInferior } from '../../componentes/HojaInferior';
import { Campo } from '../../componentes/Campo';
import { Boton } from '../../componentes/Boton';
import { Confirmacion } from '../../componentes/Confirmacion';
import { EsqueletoLista } from '../../componentes/Esqueleto';
import { EstadoVacio } from '../../componentes/EstadoVacio';
import { ServidorDespertando, useEsperaLarga } from '../../componentes/ServidorDespertando';
import { redesSociales } from '../../api/gestion';
import { useAviso } from '../../contexto/Aviso';
import { iconoRed } from '../../utils/iconos';
import { validarTexto, validarUrl } from '../../utils/validaciones';
import { colores, espacio } from '../../tema';

const ESPERA_ENTRE_MODALES = 330;

/** Hoja para crear o editar una red social del catálogo */
function HojaRed({ visible, red, onCerrar, onGuardado, onEliminar }) {
  const avisar = useAviso();
  const [nombre, setNombre] = useState('');
  const [url, setUrl] = useState('');
  const [errores, setErrores] = useState({});
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    if (!visible) return;
    setNombre(red?.nombre ?? '');
    setUrl(red?.url ?? 'https://');
    setErrores({});
  }, [visible, red]);

  const guardar = async () => {
    const nuevos = { nombre: validarTexto(nombre, 'El nombre', 45), url: validarUrl(url) };
    setErrores(nuevos);
    if (nuevos.nombre || nuevos.url) return;
    setGuardando(true);
    try {
      const datos = { nombre: nombre.trim(), url: url.trim() };
      if (red) await redesSociales.actualizar(red.id, datos);
      else await redesSociales.crear(datos);
      avisar('exito', datos.nombre, red ? 'Red actualizada' : 'Red creada');
      onGuardado();
    } catch (e) {
      if (e.estado === 409) setErrores({ nombre: e.message });
      else if (e.detalles.length) setErrores(e.porCampo);
      else avisar('error', e.message, 'No se pudo guardar');
    } finally {
      setGuardando(false);
    }
  };

  return (
    <HojaInferior visible={visible} onCerrar={onCerrar} titulo={red ? 'Editar red social' : 'Nueva red social'}>
      <Campo
        etiqueta="Nombre"
        icono={iconoRed(nombre)}
        placeholder="Ej. TikTok"
        value={nombre}
        onChangeText={(t) => {
          setNombre(t);
          if (errores.nombre) setErrores((e) => ({ ...e, nombre: null }));
        }}
        error={errores.nombre}
        autoFocus={!red}
      />
      <Campo
        etiqueta="Sitio web"
        icono="link-outline"
        placeholder="https://www.tiktok.com"
        value={url}
        onChangeText={(t) => {
          setUrl(t);
          if (errores.url) setErrores((e) => ({ ...e, url: null }));
        }}
        error={errores.url}
        keyboardType="url"
        autoCapitalize="none"
        autoCorrect={false}
      />
      <Boton titulo={red ? 'Guardar cambios' : 'Crear red'} flecha cargando={guardando} onPress={guardar} />
      {red ? <Boton titulo="Eliminar red" icono="trash-outline" variante="peligro" onPress={onEliminar} /> : null}
    </HojaInferior>
  );
}

export default function Redes() {
  const avisar = useAviso();
  const [redes, setRedes] = useState(null);
  const [error, setError] = useState(null);
  const [refrescando, setRefrescando] = useState(false);
  const [hoja, setHoja] = useState({ visible: false, red: null });
  const [aEliminar, setAEliminar] = useState(null);
  const [eliminando, setEliminando] = useState(false);
  const esperaLarga = useEsperaLarga(redes === null && !error);

  const cargar = useCallback(async () => {
    try {
      setRedes(await redesSociales.listar());
      setError(null);
    } catch (e) {
      setError(e.message);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      cargar();
    }, [cargar])
  );

  const eliminar = async () => {
    setEliminando(true);
    try {
      await redesSociales.eliminar(aEliminar.id);
      avisar('exito', aEliminar.nombre, 'Red eliminada');
      setAEliminar(null);
      cargar();
    } catch (e) {
      // 409: la red tiene perfiles asociados (regla del backend)
      setAEliminar(null);
      avisar('error', e.message, e.estado === 409 ? 'No se puede eliminar' : 'Error');
    } finally {
      setEliminando(false);
    }
  };

  return (
    <Pantalla
      conBarra
      refrescar={
        <RefreshControl
          refreshing={refrescando}
          onRefresh={async () => {
            setRefrescando(true);
            await cargar();
            setRefrescando(false);
          }}
          tintColor={colores.carbon}
        />
      }
    >
      <Animated.View entering={entrada()} style={estilos.cabecera}>
        <View style={estilos.flex}>
          <Texto variante="titulo">Redes sociales</Texto>
          <Texto variante="pequeno">Catálogo para los perfiles de cada persona</Texto>
        </View>
        <BotonCircular icono="add" oscuro etiqueta="Nueva red social" onPress={() => setHoja({ visible: true, red: null })} />
      </Animated.View>

      <ServidorDespertando visible={esperaLarga} />

      {redes === null && !error ? <EsqueletoLista filas={4} /> : null}
      {error ? (
        <EstadoVacio error icono="cloud-offline-outline" titulo="No se cargaron las redes" mensaje={error} accion="Reintentar" onAccion={cargar} />
      ) : null}
      {redes?.length === 0 ? (
        <EstadoVacio
          icono="share-social-outline"
          titulo="Sin redes todavía"
          mensaje="Crea la primera red (Facebook, Instagram…)."
          accion="Crear red"
          onAccion={() => setHoja({ visible: true, red: null })}
        />
      ) : null}

      <View style={estilos.lista}>
        {(redes ?? []).map((red, i) => (
          <Animated.View key={red.id} exiting={desaparecer} layout={reacomodo}>
            <Tarjeta orden={i} onPress={() => setHoja({ visible: true, red })} style={estilos.fila}>
              <View style={estilos.icono}>
                <Ionicons name={iconoRed(red.nombre)} size={22} color={colores.carbon} />
              </View>
              <View style={estilos.flex}>
                <Texto variante="fuerte">{red.nombre}</Texto>
                <Texto variante="pequeno" numberOfLines={1}>
                  {red.url.replace(/^https?:\/\/(www\.)?/, '')}
                </Texto>
              </View>
              <Ionicons name="chevron-forward" size={18} color={colores.textoTenue} />
            </Tarjeta>
          </Animated.View>
        ))}
      </View>

      <HojaRed
        visible={hoja.visible}
        red={hoja.red}
        onCerrar={() => setHoja((h) => ({ ...h, visible: false }))}
        onGuardado={() => {
          setHoja((h) => ({ ...h, visible: false }));
          cargar();
        }}
        onEliminar={() => {
          const red = hoja.red;
          setHoja((h) => ({ ...h, visible: false }));
          setTimeout(() => setAEliminar(red), ESPERA_ENTRE_MODALES);
        }}
      />
      <Confirmacion
        visible={Boolean(aEliminar)}
        titulo="¿Eliminar red social?"
        mensaje={`Se eliminará ${aEliminar?.nombre ?? ''}. Si alguna persona tiene un perfil en esta red, no se podrá eliminar.`}
        cargando={eliminando}
        onConfirmar={eliminar}
        onCerrar={() => setAEliminar(null)}
      />
    </Pantalla>
  );
}

const estilos = StyleSheet.create({
  flex: { flex: 1 },
  cabecera: { flexDirection: 'row', alignItems: 'center', gap: espacio.md, marginTop: espacio.sm },
  lista: { gap: espacio.md },
  fila: { flexDirection: 'row', alignItems: 'center', gap: espacio.md },
  icono: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: colores.olivaSuave,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
