import { useCallback, useState } from 'react';
import { FlatList, RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { Texto } from '../../../componentes/Texto';
import { Tarjeta } from '../../../componentes/Tarjeta';
import { Avatar } from '../../../componentes/Avatar';
import { BotonCircular } from '../../../componentes/BotonCircular';
import { Campo } from '../../../componentes/Campo';
import { Chip } from '../../../componentes/Chip';
import { Cargando } from '../../../componentes/Cargando';
import { EstadoVacio } from '../../../componentes/EstadoVacio';
import { personas as apiPersonas } from '../../../api/gestion';
import { useSesion } from '../../../contexto/Sesion';
import { saludo, sinTildes } from '../../../utils/formatos';
import { colores } from '../../../tema';

/** Ruta "/personas": lista de personas con buscador, filtro por ciudad y resumen. */
export default function ListaPersonas() {
  const insets = useSafeAreaInsets();
  const { cuenta } = useSesion();
  const [lista, setLista] = useState(null); // null = todavía cargando
  const [error, setError] = useState(null);
  const [refrescando, setRefrescando] = useState(false);
  const [busqueda, setBusqueda] = useState('');
  const [ciudad, setCiudad] = useState('Todas');

  async function cargar() {
    try {
      setLista(await apiPersonas.listarCompletas());
      setError(null);
    } catch (e) {
      setError(e.message);
    }
  }

  // useFocusEffect: carga la lista cada vez que entras a esta pantalla
  // (así se ve la persona nueva al volver del formulario)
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

  // ---- Cálculos a partir de la lista ----
  const todas = lista || [];

  // Ciudades sin repetir para los filtros: ['Todas', 'Bogotá', 'Cali', ...]
  const ciudades = ['Todas'];
  for (const persona of todas) {
    if (!ciudades.includes(persona.ciudad)) ciudades.push(persona.ciudad);
  }

  // Personas que coinciden con la búsqueda (sin importar tildes) y con la ciudad elegida
  const filtradas = todas.filter((persona) => {
    const coincideCiudad = ciudad === 'Todas' || persona.ciudad === ciudad;
    const texto = sinTildes(persona.nombreCompleto + ' ' + persona.ciudad);
    const coincideBusqueda = texto.includes(sinTildes(busqueda.trim()));
    return coincideCiudad && coincideBusqueda;
  });

  // Edad promedio
  let sumaEdades = 0;
  for (const persona of todas) sumaEdades += persona.edad;
  const edadPromedio = todas.length > 0 ? Math.round(sumaEdades / todas.length) : 0;

  // ---- Parte de arriba de la lista: saludo, resumen, buscador y filtros ----
  const cabecera = (
    <View style={estilos.cabecera}>
      <View style={estilos.saludo}>
        <Avatar nombre={cuenta?.nombre} oscuro />
        <View style={estilos.flex}>
          <Texto variante="pequeno">{saludo()},</Texto>
          <Texto variante="subtitulo" numberOfLines={1}>{cuenta?.nombre}</Texto>
        </View>
        <BotonCircular icono="add" oscuro onPress={() => router.push('/personas/formulario')} />
      </View>

      <Texto variante="titulo">Personal</Texto>

      <View style={estilos.resumen}>
        <Tarjeta tono="verde" style={estilos.flex}>
          <Texto variante="pequeno" color={colores.carbon}>Personas activas</Texto>
          <Texto variante="gigante">{lista ? lista.length : '–'}</Texto>
        </Tarjeta>
        <Tarjeta style={estilos.flex}>
          <Texto variante="pequeno">Edad promedio</Texto>
          <Texto variante="gigante">{lista ? edadPromedio : '–'}</Texto>
        </Tarjeta>
      </View>

      <Campo icono="search" placeholder="Buscar por nombre o ciudad" value={busqueda} onChangeText={setBusqueda} autoCorrect={false} />

      {/* Filtros por ciudad (solo si hay más de una ciudad) */}
      {ciudades.length > 2 ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={estilos.chips}>
          {ciudades.map((c) => (
            <Chip key={c} texto={c} activo={ciudad === c} onPress={() => setCiudad(c)} />
          ))}
        </ScrollView>
      ) : null}

      {lista === null && !error ? <Cargando /> : null}
    </View>
  );

  // ---- Qué mostrar si la lista está vacía ----
  let vacio = null;
  if (error) {
    vacio = <EstadoVacio icono="cloud-offline-outline" titulo="No pudimos cargar el personal" mensaje={error} accion="Reintentar" onAccion={cargar} />;
  } else if (lista && lista.length === 0) {
    vacio = <EstadoVacio titulo="Aún no hay personas" mensaje="Agrega la primera persona de tu equipo." accion="Agregar persona" onAccion={() => router.push('/personas/formulario')} />;
  } else if (lista) {
    vacio = <EstadoVacio icono="search" titulo="Sin resultados" mensaje="Prueba con otro nombre o ciudad." />;
  }

  return (
    <FlatList
      data={error ? [] : filtradas}
      keyExtractor={(persona) => String(persona.id)}
      renderItem={({ item, index }) => <FilaPersona persona={item} indice={index} />}
      ListHeaderComponent={cabecera}
      ListEmptyComponent={vacio}
      contentContainerStyle={[estilos.contenido, { paddingTop: insets.top + 8, paddingBottom: insets.bottom + 120 }]}
      keyboardShouldPersistTaps="handled"
      refreshControl={<RefreshControl refreshing={refrescando} onRefresh={refrescar} />}
      style={{ backgroundColor: colores.fondo }}
    />
  );
}

/** Una fila de la lista: avatar, nombre, ciudad, cuántos teléfonos y perfiles, y la edad. */
function FilaPersona({ persona, indice }) {
  return (
    // Cada fila aparece bajando, un poco después que la anterior
    <Animated.View entering={FadeInDown.delay(Math.min(indice, 6) * 50)}>
      <Tarjeta onPress={() => router.push('/personas/' + persona.id)} style={estilos.fila}>
        <Avatar nombre={persona.nombreCompleto} />
        <View style={estilos.flex}>
          <Texto variante="fuerte" numberOfLines={1}>{persona.nombreCompleto}</Texto>
          <Texto variante="pequeno">{persona.ciudad}</Texto>
          <View style={estilos.insignias}>
            <Ionicons name="call-outline" size={12} color={colores.olivaOscuro} />
            <Texto variante="pequeno">{persona.telefonos.length}</Texto>
            <Ionicons name="share-social-outline" size={12} color={colores.avellanaOscuro} />
            <Texto variante="pequeno">{persona.perfilesSociales.length}</Texto>
          </View>
        </View>
        <View style={estilos.edad}>
          <Texto variante="numero">{persona.edad}</Texto>
          <Texto variante="pequeno">años</Texto>
        </View>
      </Tarjeta>
    </Animated.View>
  );
}

const estilos = StyleSheet.create({
  contenido: { paddingHorizontal: 20, gap: 12 },
  cabecera: { gap: 16, marginBottom: 4 },
  saludo: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  flex: { flex: 1 },
  resumen: { flexDirection: 'row', gap: 12 },
  chips: { gap: 8 },
  fila: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  insignias: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 4 },
  edad: { alignItems: 'flex-end' },
});
