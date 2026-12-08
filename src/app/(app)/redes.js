import { useCallback, useEffect, useState } from 'react';
import { Alert, RefreshControl, StyleSheet, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Pantalla } from '../../componentes/Pantalla';
import { Texto } from '../../componentes/Texto';
import { Tarjeta } from '../../componentes/Tarjeta';
import { BotonCircular } from '../../componentes/BotonCircular';
import { HojaInferior } from '../../componentes/HojaInferior';
import { Campo } from '../../componentes/Campo';
import { Boton } from '../../componentes/Boton';
import { Cargando } from '../../componentes/Cargando';
import { EstadoVacio } from '../../componentes/EstadoVacio';
import { redesSociales } from '../../api/gestion';
import { useAviso } from '../../contexto/Aviso';
import { iconoRed } from '../../utils/iconos';
import { validarTexto, validarUrl } from '../../utils/validaciones';
import { colores } from '../../tema';

/** Ruta "/redes": catálogo de redes sociales (crear, editar y eliminar). */
export default function Redes() {
  const avisar = useAviso();
  const [redes, setRedes] = useState(null); // null = cargando
  const [error, setError] = useState(null);
  const [refrescando, setRefrescando] = useState(false);
  const [hoja, setHoja] = useState({ visible: false, red: null }); // red = la que se edita o null si es nueva

  async function cargar() {
    try {
      setRedes(await redesSociales.listar());
      setError(null);
    } catch (e) {
      setError(e.message);
    }
  }

  useFocusEffect(
    useCallback(() => {
      cargar();
    }, [])
  );

  async function refrescar() {
    setRefrescando(true);
    await cargar();
    setRefrescando(false);
  }

  function eliminar(red) {
    Alert.alert('¿Eliminar red social?', 'Si alguna persona tiene un perfil en ' + red.nombre + ', no se podrá eliminar.', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Eliminar',
        style: 'destructive',
        onPress: async () => {
          try {
            await redesSociales.eliminar(red.id);
            avisar('exito', 'Red eliminada');
            setHoja({ ...hoja, visible: false });
            cargar();
          } catch (e) {
            // 409 = la red tiene perfiles (regla del backend)
            avisar('error', e.message);
          }
        },
      },
    ]);
  }

  return (
    <Pantalla conBarra refrescar={<RefreshControl refreshing={refrescando} onRefresh={refrescar} />}>
      <View style={estilos.cabecera}>
        <View style={estilos.flex}>
          <Texto variante="titulo">Redes sociales</Texto>
          <Texto variante="pequeno">Catálogo para los perfiles de cada persona</Texto>
        </View>
        <BotonCircular icono="add" oscuro onPress={() => setHoja({ visible: true, red: null })} />
      </View>

      {redes === null && !error ? <Cargando /> : null}
      {error ? <EstadoVacio icono="cloud-offline-outline" titulo="No se cargaron las redes" mensaje={error} accion="Reintentar" onAccion={cargar} /> : null}
      {redes && redes.length === 0 ? <EstadoVacio icono="share-social-outline" titulo="Sin redes todavía" mensaje="Crea la primera red (Facebook, Instagram…)." /> : null}

      {(redes || []).map((red) => (
        <Tarjeta key={red.id} onPress={() => setHoja({ visible: true, red })} style={estilos.fila}>
          <Ionicons name={iconoRed(red.nombre)} size={24} color={colores.carbon} />
          <View style={estilos.flex}>
            <Texto variante="fuerte">{red.nombre}</Texto>
            <Texto variante="pequeno" numberOfLines={1}>{red.url}</Texto>
          </View>
          <Ionicons name="chevron-forward" size={18} color={colores.textoSuave} />
        </Tarjeta>
      ))}

      <HojaRed
        visible={hoja.visible}
        red={hoja.red}
        onCerrar={() => setHoja({ ...hoja, visible: false })}
        onGuardado={() => {
          setHoja({ ...hoja, visible: false });
          cargar();
        }}
        onEliminar={eliminar}
      />
    </Pantalla>
  );
}

/** Hoja para crear o editar una red social (nombre y sitio web). */
function HojaRed({ visible, red, onCerrar, onGuardado, onEliminar }) {
  const avisar = useAviso();
  const [nombre, setNombre] = useState('');
  const [url, setUrl] = useState('');
  const [errores, setErrores] = useState({});
  const [guardando, setGuardando] = useState(false);

  // Cada vez que se abre, llena el formulario (o lo deja limpio si es nueva)
  useEffect(() => {
    if (visible) {
      setNombre(red ? red.nombre : '');
      setUrl(red ? red.url : 'https://');
      setErrores({});
    }
  }, [visible, red]);

  async function guardar() {
    const nuevosErrores = { nombre: validarTexto(nombre, 'El nombre', 45), url: validarUrl(url) };
    setErrores(nuevosErrores);
    if (nuevosErrores.nombre || nuevosErrores.url) return;

    setGuardando(true);
    try {
      const datos = { nombre: nombre.trim(), url: url.trim() };
      if (red) await redesSociales.actualizar(red.id, datos);
      else await redesSociales.crear(datos);
      avisar('exito', red ? 'Red actualizada' : 'Red creada');
      onGuardado();
    } catch (e) {
      // 409 = ya existe una red con ese nombre
      if (e.estado === 409) setErrores({ nombre: e.message });
      else if (e.tieneDetalles) setErrores(e.porCampo);
      else avisar('error', e.message);
    }
    setGuardando(false);
  }

  return (
    <HojaInferior visible={visible} onCerrar={onCerrar} titulo={red ? 'Editar red social' : 'Nueva red social'}>
      <Campo etiqueta="Nombre" icono={iconoRed(nombre)} placeholder="Ej. TikTok" value={nombre} onChangeText={setNombre} error={errores.nombre} />
      <Campo
        etiqueta="Sitio web"
        icono="link-outline"
        placeholder="https://www.tiktok.com"
        value={url}
        onChangeText={setUrl}
        error={errores.url}
        keyboardType="url"
        autoCapitalize="none"
        autoCorrect={false}
      />
      <Boton titulo={red ? 'Guardar cambios' : 'Crear red'} flecha cargando={guardando} onPress={guardar} />
      {red ? <Boton titulo="Eliminar red" icono="trash-outline" variante="peligro" onPress={() => onEliminar(red)} /> : null}
    </HojaInferior>
  );
}

const estilos = StyleSheet.create({
  cabecera: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  flex: { flex: 1 },
  fila: { flexDirection: 'row', alignItems: 'center', gap: 12 },
});
