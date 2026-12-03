import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import Animated from 'react-native-reanimated';
import { entrada, aparecer } from '../../tema/animaciones';
import { Ionicons } from '@expo/vector-icons';
import { Pantalla } from '../../componentes/Pantalla';
import { Texto } from '../../componentes/Texto';
import { Tarjeta } from '../../componentes/Tarjeta';
import { Boton } from '../../componentes/Boton';
import { ServidorDespertando, useEsperaLarga } from '../../componentes/ServidorDespertando';
import { personas } from '../../api/gestion';
import { descargarReporte, abrirReporte, compartirReporte } from '../../api/reportes';
import { useSesion } from '../../contexto/Sesion';
import { useAviso } from '../../contexto/Aviso';
import { colores, radios, espacio } from '../../tema';

const PASOS = [
  { id: 'datos', texto: 'Consultando el servicio de gestión' },
  { id: 'pdf', texto: 'Generando el PDF con pdfkit' },
  { id: 'listo', texto: 'Reporte listo en tu iPhone' },
];

const CONTENIDO = [
  'Fecha, hora y correo de quien lo solicita',
  'Cada persona con edad y ciudad',
  'Teléfonos con su tipo y estado',
  'Perfiles sociales con su dirección',
  'Paginación “Página X de Y”',
];

/** Lista de pasos que se van marcando mientras se genera el reporte */
function Pasos({ actual }) {
  return (
    <View style={estilos.pasos}>
      {PASOS.map((paso, i) => {
        const hecho = i < actual || actual === PASOS.length - 1;
        const enCurso = i === actual && actual < PASOS.length - 1;
        return (
          <Animated.View key={paso.id} entering={entrada(i)} style={estilos.paso}>
            <View style={[estilos.circuloPaso, hecho && estilos.pasoHecho]}>
              {hecho ? (
                <Animated.View entering={aparecer}>
                  <Ionicons name="checkmark" size={14} color={colores.carbon} />
                </Animated.View>
              ) : enCurso ? (
                <ActivityIndicator size="small" color={colores.oliva} />
              ) : null}
            </View>
            <Texto variante="cuerpo" color={hecho || enCurso ? colores.blanco : 'rgba(255,255,255,0.45)'}>
              {paso.texto}
            </Texto>
          </Animated.View>
        );
      })}
    </View>
  );
}

export default function Reporte() {
  const { token, cuenta } = useSesion();
  const avisar = useAviso();
  const [total, setTotal] = useState(null);
  const [generando, setGenerando] = useState(false);
  const [paso, setPaso] = useState(-1);
  const [descarga, setDescarga] = useState(null);
  const esperaLarga = useEsperaLarga(generando, 8000);

  useFocusEffect(
    useCallback(() => {
      personas
        .listar()
        .then((l) => setTotal(l.length))
        .catch(() => setTotal(null));
    }, [])
  );

  // Avanza visualmente al paso "Generando PDF" mientras el servidor trabaja
  useEffect(() => {
    if (!generando) return undefined;
    const t = setTimeout(() => setPaso((p) => (p === 0 ? 1 : p)), 1400);
    return () => clearTimeout(t);
  }, [generando]);

  const generar = async () => {
    setGenerando(true);
    setDescarga(null);
    setPaso(0);
    try {
      const resultado = await descargarReporte(token);
      setPaso(2);
      setDescarga({ ...resultado, fecha: new Date() });
      avisar('exito', resultado.nombre, 'Reporte generado');
      await abrirReporte(resultado);
    } catch (e) {
      setPaso(-1);
      avisar('error', e.message, 'No se pudo generar el reporte');
    } finally {
      setGenerando(false);
    }
  };

  return (
    <Pantalla conBarra>
      <Animated.View entering={entrada()} style={estilos.cabecera}>
        <Texto variante="titulo">Reporte</Texto>
        <Texto variante="pequeno">PDF con todo el personal activo</Texto>
      </Animated.View>

      <Tarjeta tono="oscura" rayas orden={1} style={estilos.principal}>
        <View style={estilos.filaSuperior}>
          <View style={estilos.iconoPdf}>
            <Ionicons name="document-text" size={22} color={colores.carbon} />
          </View>
          <View style={estilos.total}>
            <Texto variante="gigante" color={colores.blanco}>
              {total ?? '–'}
            </Texto>
            <Texto variante="pequeno" color="rgba(255,255,255,0.6)">
              personas
            </Texto>
          </View>
        </View>
        <Texto variante="subtitulo" color={colores.blanco} style={estilos.tituloReporte}>
          Reporte de personal
        </Texto>
        <Texto variante="pequeno" color="rgba(255,255,255,0.6)">
          Solicitado por {cuenta?.correo ?? 'tu cuenta'}
        </Texto>

        {paso >= 0 ? <Pasos actual={paso} /> : null}

        <Boton
          titulo={generando ? 'Generando…' : descarga ? 'Generar de nuevo' : 'Generar PDF'}
          variante="verde"
          flecha
          cargando={generando}
          onPress={generar}
          style={estilos.botonPrincipal}
        />
      </Tarjeta>

      <ServidorDespertando visible={esperaLarga} />

      {descarga ? (
        <Animated.View entering={aparecer}>
          <Tarjeta style={estilos.archivo}>
            <View style={estilos.filaArchivo}>
              <View style={estilos.iconoArchivo}>
                <Ionicons name="document-outline" size={22} color={colores.avellanaOscuro} />
              </View>
              <View style={estilos.flex}>
                <Texto variante="fuerte" numberOfLines={1}>
                  {descarga.nombre}
                </Texto>
                <Texto variante="pequeno">
                  Generado a las{' '}
                  {descarga.fecha.toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit' })}
                </Texto>
              </View>
            </View>
            <View style={estilos.acciones}>
              <Boton titulo="Abrir" icono="eye-outline" onPress={() => abrirReporte(descarga)} style={estilos.flex} />
              <Boton
                titulo="Compartir"
                icono="share-outline"
                variante="claro"
                borde
                onPress={() => compartirReporte(descarga)}
                style={estilos.flex}
              />
            </View>
          </Tarjeta>
        </Animated.View>
      ) : null}

      <Tarjeta orden={2} style={estilos.incluye}>
        <Texto variante="subtitulo">¿Qué incluye?</Texto>
        {CONTENIDO.map((linea) => (
          <View key={linea} style={estilos.linea}>
            <View style={estilos.check}>
              <Ionicons name="checkmark" size={12} color={colores.olivaOscuro} />
            </View>
            <Texto variante="cuerpo" style={estilos.flex}>
              {linea}
            </Texto>
          </View>
        ))}
      </Tarjeta>
    </Pantalla>
  );
}

const estilos = StyleSheet.create({
  flex: { flex: 1 },
  cabecera: { marginTop: espacio.sm },
  principal: { padding: espacio.xl, gap: espacio.xs },
  filaSuperior: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  iconoPdf: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colores.oliva,
    alignItems: 'center',
    justifyContent: 'center',
  },
  total: { alignItems: 'flex-end' },
  tituloReporte: { marginTop: espacio.lg, fontSize: 22 },
  pasos: { gap: espacio.md, marginTop: espacio.lg },
  paso: { flexDirection: 'row', alignItems: 'center', gap: espacio.md },
  circuloPaso: {
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.25)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pasoHecho: { backgroundColor: colores.oliva, borderColor: colores.oliva },
  botonPrincipal: { marginTop: espacio.xl },
  archivo: { gap: espacio.lg },
  filaArchivo: { flexDirection: 'row', alignItems: 'center', gap: espacio.md },
  iconoArchivo: {
    width: 46,
    height: 46,
    borderRadius: radios.md,
    backgroundColor: colores.avellanaSuave,
    alignItems: 'center',
    justifyContent: 'center',
  },
  acciones: { flexDirection: 'row', gap: espacio.md },
  incluye: { gap: espacio.md },
  linea: { flexDirection: 'row', alignItems: 'center', gap: espacio.md },
  check: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: colores.olivaSuave,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
