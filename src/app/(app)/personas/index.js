import { useCallback, useMemo, useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import Animated from 'react-native-reanimated';
import { entrada, reacomodo } from '../../../tema/animaciones';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Texto } from '../../../componentes/Texto';
import { Tarjeta } from '../../../componentes/Tarjeta';
import { Avatar } from '../../../componentes/Avatar';
import { BotonCircular } from '../../../componentes/BotonCircular';
import { Campo } from '../../../componentes/Campo';
import { Chip } from '../../../componentes/Chip';
import { EsqueletoLista } from '../../../componentes/Esqueleto';
import { EstadoVacio } from '../../../componentes/EstadoVacio';
import { ServidorDespertando, useEsperaLarga } from '../../../componentes/ServidorDespertando';
import { personas as apiPersonas } from '../../../api/gestion';
import { useSesion } from '../../../contexto/Sesion';
import { colores, radios, espacio } from '../../../tema';
import { normalizar, saludo } from '../../../utils/formatos';

/** Fila de la lista: avatar, nombre, ciudad y la edad como número grande */
function FilaPersona({ persona, indice }) {
  return (
    <Animated.View entering={entrada(indice)}>
      <Tarjeta onPress={() => router.push(`/personas/${persona.id}`)} style={estilos.fila}>
        <Avatar nombre={persona.nombreCompleto} />
        <View style={estilos.filaTextos}>
          <Texto variante="fuerte" numberOfLines={1}>
            {persona.nombreCompleto}
          </Texto>
          <View style={estilos.filaDetalles}>
            <Ionicons name="location-outline" size={13} color={colores.textoSuave} />
            <Texto variante="pequeno" numberOfLines={1} style={estilos.ciudad}>
              {persona.ciudad}
            </Texto>
          </View>
          <View style={estilos.insignias}>
            <View style={estilos.insignia}>
              <Ionicons name="call-outline" size={11} color={colores.olivaOscuro} />
              <Texto variante="diminuto" color={colores.olivaOscuro}>
                {persona.telefonos?.length ?? 0}
              </Texto>
            </View>
            <View style={[estilos.insignia, estilos.insigniaCalida]}>
              <Ionicons name="share-social-outline" size={11} color={colores.avellanaOscuro} />
              <Texto variante="diminuto" color={colores.avellanaOscuro}>
                {persona.perfilesSociales?.length ?? 0}
              </Texto>
            </View>
          </View>
        </View>
        <View style={estilos.edad}>
          <Texto variante="numero">{persona.edad}</Texto>
          <Texto variante="diminuto">años</Texto>
        </View>
      </Tarjeta>
    </Animated.View>
  );
}

export default function ListaPersonas() {
  const insets = useSafeAreaInsets();
  const { cuenta } = useSesion();
  const [lista, setLista] = useState(null);
  const [error, setError] = useState(null);
  const [refrescando, setRefrescando] = useState(false);
  const [busqueda, setBusqueda] = useState('');
  const [ciudad, setCiudad] = useState('Todas');
  const esperaLarga = useEsperaLarga(lista === null && !error);

  const cargar = useCallback(async () => {
    try {
      const datos = await apiPersonas.listarCompletas();
      setLista(datos);
      setError(null);
    } catch (e) {
      setError(e.message);
    }
  }, []);

  // Recarga cada vez que vuelves a esta pantalla (después de crear o editar)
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

  const ciudades = useMemo(
    () => ['Todas', ...new Set((lista ?? []).map((p) => p.ciudad).sort((a, b) => a.localeCompare(b)))],
    [lista]
  );

  const filtradas = useMemo(() => {
    const q = normalizar(busqueda.trim());
    return (lista ?? []).filter(
      (p) =>
        (ciudad === 'Todas' || p.ciudad === ciudad) &&
        (!q || normalizar(`${p.nombreCompleto} ${p.ciudad}`).includes(q))
    );
  }, [lista, busqueda, ciudad]);

  const edadPromedio = useMemo(() => {
    if (!lista?.length) return 0;
    return Math.round(lista.reduce((s, p) => s + (p.edad ?? 0), 0) / lista.length);
  }, [lista]);

  const cabecera = (
    <View style={estilos.cabecera}>
      <Animated.View entering={entrada()} style={estilos.saludo}>
        <Avatar nombre={cuenta?.nombre || 'Usuario'} oscuro />
        <View style={estilos.saludoTextos}>
          <Texto variante="pequeno">{saludo()},</Texto>
          <Texto variante="subtitulo" numberOfLines={1}>
            {cuenta?.nombre?.split(' ')[0] || 'bienvenido'}
          </Texto>
        </View>
        <BotonCircular icono="add" oscuro etiqueta="Agregar persona" onPress={() => router.push('/personas/formulario')} />
      </Animated.View>

      <Animated.View entering={entrada(1)}>
        <Texto variante="titulo">Personal</Texto>
      </Animated.View>

      <View style={estilos.resumen}>
        <Tarjeta tono="verde" rayas orden={1} style={estilos.resumenTarjeta}>
          <Texto variante="pequeno" color={colores.carbon}>
            Personas activas
          </Texto>
          <Texto variante="gigante">{lista ? lista.length : '–'}</Texto>
        </Tarjeta>
        <Tarjeta orden={2} style={estilos.resumenTarjeta}>
          <Texto variante="pequeno">Edad promedio</Texto>
          <View style={estilos.conUnidad}>
            <Texto variante="gigante">{lista ? edadPromedio : '–'}</Texto>
            <Texto variante="pequeno">años</Texto>
          </View>
        </Tarjeta>
      </View>

      <Campo
        icono="search"
        placeholder="Buscar por nombre o ciudad"
        value={busqueda}
        onChangeText={setBusqueda}
        autoCorrect={false}
        clearButtonMode="while-editing"
        returnKeyType="search"
      />

      {ciudades.length > 2 ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={estilos.chips}>
          {ciudades.map((c) => (
            <Chip key={c} texto={c} activo={ciudad === c} onPress={() => setCiudad(c)} />
          ))}
        </ScrollView>
      ) : null}

      <ServidorDespertando visible={esperaLarga} />
      {lista === null && !error ? <EsqueletoLista /> : null}
    </View>
  );

  const vacio =
    lista === null ? null : error ? (
      <EstadoVacio
        error
        icono="cloud-offline-outline"
        titulo="No pudimos cargar el personal"
        mensaje={error}
        accion="Reintentar"
        onAccion={cargar}
      />
    ) : lista.length === 0 ? (
      <EstadoVacio
        titulo="Aún no hay personas"
        mensaje="Agrega la primera persona de tu equipo."
        accion="Agregar persona"
        onAccion={() => router.push('/personas/formulario')}
      />
    ) : (
      <EstadoVacio icono="search" titulo="Sin resultados" mensaje="Prueba con otro nombre o ciudad." />
    );

  return (
    <Animated.FlatList
      data={error ? [] : filtradas}
      keyExtractor={(p) => String(p.id)}
      renderItem={({ item, index }) => <FilaPersona persona={item} indice={index} />}
      ListHeaderComponent={cabecera}
      ListEmptyComponent={vacio}
      itemLayoutAnimation={reacomodo}
      contentContainerStyle={[estilos.contenido, { paddingTop: insets.top + espacio.sm, paddingBottom: insets.bottom + 120 }]}
      ItemSeparatorComponent={() => <View style={{ height: espacio.md }} />}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
      showsVerticalScrollIndicator={false}
      refreshControl={<RefreshControl refreshing={refrescando} onRefresh={refrescar} tintColor={colores.carbon} />}
      style={estilos.fondo}
    />
  );
}

const estilos = StyleSheet.create({
  fondo: { flex: 1, backgroundColor: colores.fondo },
  contenido: { paddingHorizontal: espacio.xl },
  cabecera: { gap: espacio.lg, marginBottom: espacio.lg },
  saludo: { flexDirection: 'row', alignItems: 'center', gap: espacio.md },
  saludoTextos: { flex: 1 },
  resumen: { flexDirection: 'row', gap: espacio.md },
  resumenTarjeta: { flex: 1, minHeight: 120, justifyContent: 'space-between' },
  conUnidad: { flexDirection: 'row', alignItems: 'flex-end', gap: 4 },
  chips: { gap: espacio.sm, paddingRight: espacio.xl },
  fila: { flexDirection: 'row', alignItems: 'center', gap: espacio.md },
  filaTextos: { flex: 1, gap: 3 },
  filaDetalles: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  ciudad: { flexShrink: 1 },
  insignias: { flexDirection: 'row', gap: 6, marginTop: 3 },
  insignia: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radios.pildora,
    backgroundColor: colores.olivaSuave,
  },
  insigniaCalida: { backgroundColor: colores.avellanaSuave },
  edad: { alignItems: 'flex-end', minWidth: 44 },
});
