import { StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import Animated from 'react-native-reanimated';
import { entrada } from '../../tema/animaciones';
import { Ionicons } from '@expo/vector-icons';
import { Pantalla } from '../../componentes/Pantalla';
import { Texto } from '../../componentes/Texto';
import { Tarjeta } from '../../componentes/Tarjeta';
import { Boton } from '../../componentes/Boton';
import { Avatar } from '../../componentes/Avatar';
import { Marca } from '../../componentes/Marca';
import { colores, radios, espacio, sombra } from '../../tema';

/** Tarjetita de la vista previa: aparece con una entrada suave, sin moverse después */
function Flotante({ orden = 0, children, style }) {
  return (
    <Animated.View entering={entrada(orden)} style={style}>
      {children}
    </Animated.View>
  );
}

export default function Bienvenida() {
  return (
    <Pantalla style={estilos.contenido}>
      <Animated.View entering={entrada()} style={estilos.marcaFila}>
        <Marca />
        <Texto variante="subtitulo">Gestión de Personal</Texto>
      </Animated.View>

      <Animated.View entering={entrada(1)}>
        <Texto variante="titulo" style={estilos.titular}>
          Tu equipo,{'\n'}en un solo lugar.
        </Texto>
        <Texto variante="cuerpo" color={colores.textoSuave} style={estilos.bajada}>
          Registra personas, sus teléfonos y redes sociales, y descarga el reporte en PDF.
        </Texto>
      </Animated.View>

      {/* Vista previa de la app, en el estilo del diseño */}
      <View style={estilos.vitrina}>
        <Flotante orden={2} style={[estilos.mini, estilos.miniPersona]}>
          <Avatar nombre="María José Peñaloza" tamano={40} />
          <View style={estilos.flex}>
            <Texto variante="fuerte" numberOfLines={1}>
              María José Peñaloza
            </Texto>
            <Texto variante="pequeno">Bogotá</Texto>
          </View>
          <View style={estilos.edad}>
            <Texto variante="numero">36</Texto>
            <Texto variante="diminuto">años</Texto>
          </View>
        </Flotante>

        <View style={estilos.filaMini}>
          <Flotante orden={3} style={[estilos.mini, estilos.miniDato]}>
            <View style={estilos.icono}>
              <Ionicons name="call-outline" size={18} color={colores.olivaOscuro} />
            </View>
            <Texto variante="gigante" style={estilos.dato}>
              12
            </Texto>
            <Texto variante="pequeno">teléfonos</Texto>
          </Flotante>
          <Flotante orden={4} style={[estilos.mini, estilos.miniOscura]}>
            <Ionicons name="document-text-outline" size={22} color={colores.oliva} />
            <Texto variante="fuerte" color={colores.blanco} style={estilos.reporte}>
              Reporte PDF
            </Texto>
            <View style={estilos.flechita}>
              <Ionicons name="arrow-up-outline" size={14} color={colores.carbon} style={estilos.diagonal} />
            </View>
          </Flotante>
        </View>
      </View>

      <Tarjeta tono="verde" rayas orden={3} style={estilos.llamado}>
        <Texto variante="subtitulo" style={estilos.llamadoTitulo}>
          Empieza en segundos
        </Texto>
        <Texto variante="pequeno" color={colores.carbon} style={estilos.llamadoTexto}>
          Entra con tu correo, Google o Facebook.
        </Texto>
        <Boton titulo="Crear cuenta" flecha onPress={() => router.push('/registro')} />
        <Boton titulo="Ya tengo cuenta" variante="claro" onPress={() => router.push('/login')} style={estilos.secundario} />
      </Tarjeta>
    </Pantalla>
  );
}

const estilos = StyleSheet.create({
  contenido: { gap: espacio.xl },
  marcaFila: { flexDirection: 'row', alignItems: 'center', gap: espacio.md, marginTop: espacio.sm },
  titular: { fontSize: 36, lineHeight: 42, letterSpacing: -1 },
  bajada: { marginTop: espacio.sm, lineHeight: 22 },
  vitrina: { gap: espacio.md },
  mini: { backgroundColor: colores.blanco, borderRadius: radios.lg, padding: espacio.lg, ...sombra },
  miniPersona: { flexDirection: 'row', alignItems: 'center', gap: espacio.md },
  flex: { flex: 1 },
  edad: { alignItems: 'flex-end' },
  filaMini: { flexDirection: 'row', gap: espacio.md },
  miniDato: { flex: 1, gap: 2 },
  icono: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colores.olivaSuave,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: espacio.sm,
  },
  dato: { fontSize: 38 },
  miniOscura: { flex: 1, backgroundColor: colores.carbon, justifyContent: 'space-between' },
  reporte: { marginTop: espacio.xl },
  flechita: {
    position: 'absolute',
    top: espacio.lg,
    right: espacio.lg,
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: colores.blanco,
    alignItems: 'center',
    justifyContent: 'center',
  },
  diagonal: { transform: [{ rotate: '45deg' }] },
  llamado: { gap: espacio.md, padding: espacio.xl },
  llamadoTitulo: { fontSize: 22 },
  llamadoTexto: { marginTop: -espacio.sm, marginBottom: espacio.sm, opacity: 0.75 },
  secundario: { marginTop: -2 },
});
