import { useCallback, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Pantalla } from '../../componentes/Pantalla';
import { Texto } from '../../componentes/Texto';
import { Tarjeta } from '../../componentes/Tarjeta';
import { Boton } from '../../componentes/Boton';
import { personas } from '../../api/gestion';
import { descargarReporte, abrirReporte, compartirReporte } from '../../api/reportes';
import { useSesion } from '../../contexto/Sesion';
import { useAviso } from '../../contexto/Aviso';
import { colores } from '../../tema';

// Lo que trae el PDF (se muestra como lista en la pantalla)
const CONTENIDO = [
  'Fecha, hora y correo de quien lo solicita',
  'Cada persona con edad y ciudad',
  'Teléfonos con su tipo y estado',
  'Perfiles sociales con su dirección',
  'Paginación "Página X de Y"',
];

/** Ruta "/reporte": genera el PDF con el microservicio de reportes y lo abre en el iPhone. */
export default function Reporte() {
  const { token, cuenta } = useSesion();
  const avisar = useAviso();
  const [total, setTotal] = useState(null); // cuántas personas activas hay
  const [generando, setGenerando] = useState(false);
  const [archivo, setArchivo] = useState(null); // el PDF descargado

  // Al entrar a la pestaña: cuenta las personas
  useFocusEffect(
    useCallback(() => {
      personas
        .listar()
        .then((lista) => setTotal(lista.length))
        .catch(() => setTotal(null));
    }, [])
  );

  async function generar() {
    setGenerando(true);
    try {
      const pdf = await descargarReporte(token);
      setArchivo(pdf);
      avisar('exito', 'Reporte generado');
      await abrirReporte(pdf);
    } catch (e) {
      avisar('error', e.message);
    }
    setGenerando(false);
  }

  return (
    <Pantalla conBarra>
      <Texto variante="titulo">Reporte</Texto>
      <Texto variante="pequeno">PDF con todo el personal activo</Texto>

      <Tarjeta tono="oscura" style={estilos.principal}>
        <View style={estilos.fila}>
          <View style={estilos.iconoPdf}>
            <Ionicons name="document-text" size={22} color={colores.carbon} />
          </View>
          <Texto variante="gigante" color={colores.blanco}>{total ?? '–'}</Texto>
          <Texto variante="pequeno">personas</Texto>
        </View>
        <Texto variante="subtitulo" color={colores.blanco}>Reporte de personal</Texto>
        <Texto variante="pequeno">Solicitado por {cuenta?.correo}</Texto>
        {generando ? <Texto variante="pequeno">Generando el PDF… puede tardar si el servidor estaba dormido.</Texto> : null}
        <Boton titulo={archivo ? 'Generar de nuevo' : 'Generar PDF'} variante="verde" flecha cargando={generando} onPress={generar} />
      </Tarjeta>

      {/* Después de generarlo: botones para abrirlo otra vez o compartirlo */}
      {archivo ? (
        <View style={estilos.fila}>
          <Boton titulo="Abrir" icono="eye-outline" onPress={() => abrirReporte(archivo)} style={estilos.flex} />
          <Boton titulo="Compartir" icono="share-outline" variante="claro" onPress={() => compartirReporte(archivo)} style={estilos.flex} />
        </View>
      ) : null}

      <Tarjeta style={estilos.incluye}>
        <Texto variante="subtitulo">¿Qué incluye?</Texto>
        {CONTENIDO.map((linea) => (
          <View key={linea} style={estilos.fila}>
            <Ionicons name="checkmark-circle" size={18} color={colores.olivaOscuro} />
            <Texto variante="cuerpo" style={estilos.flex}>{linea}</Texto>
          </View>
        ))}
      </Tarjeta>
    </Pantalla>
  );
}

const estilos = StyleSheet.create({
  principal: { gap: 10, padding: 20 },
  fila: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  flex: { flex: 1 },
  iconoPdf: { width: 44, height: 44, borderRadius: 22, backgroundColor: colores.oliva, alignItems: 'center', justifyContent: 'center' },
  incluye: { gap: 10 },
});
