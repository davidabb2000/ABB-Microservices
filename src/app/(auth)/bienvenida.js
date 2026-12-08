import { StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { Pantalla } from '../../componentes/Pantalla';
import { Texto } from '../../componentes/Texto';
import { Tarjeta } from '../../componentes/Tarjeta';
import { Boton } from '../../componentes/Boton';
import { colores } from '../../tema';

/** Primera pantalla cuando no hay sesión: presenta la app y lleva a registro o login. */
export default function Bienvenida() {
  return (
    <Pantalla>
      {/* entering={FadeInDown}: el bloque aparece bajando suavemente */}
      <Animated.View entering={FadeInDown} style={estilos.marca}>
        <View style={estilos.logo}>
          <Ionicons name="people" size={24} color={colores.carbon} />
        </View>
        <Texto variante="subtitulo">Gestión de Personal</Texto>
      </Animated.View>

      <Animated.View entering={FadeInDown.delay(100)} style={estilos.textos}>
        <Texto variante="titulo">Tu equipo,{'\n'}en un solo lugar.</Texto>
        <Texto variante="cuerpo" color={colores.textoSuave}>
          Registra personas, sus teléfonos y redes sociales, y descarga el reporte en PDF.
        </Texto>
      </Animated.View>

      {/* Tres tarjetas de ejemplo que muestran qué hace la app */}
      <Animated.View entering={FadeInDown.delay(200)} style={estilos.ejemplos}>
        <Tarjeta style={estilos.ejemplo}>
          <Ionicons name="people-outline" size={22} color={colores.olivaOscuro} />
          <Texto variante="pequeno" color={colores.carbon}>Personas</Texto>
        </Tarjeta>
        <Tarjeta style={estilos.ejemplo}>
          <Ionicons name="call-outline" size={22} color={colores.olivaOscuro} />
          <Texto variante="pequeno" color={colores.carbon}>Teléfonos</Texto>
        </Tarjeta>
        <Tarjeta tono="oscura" style={estilos.ejemplo}>
          <Ionicons name="document-text-outline" size={22} color={colores.oliva} />
          <Texto variante="pequeno" color={colores.blanco}>Reporte PDF</Texto>
        </Tarjeta>
      </Animated.View>

      <Animated.View entering={FadeInDown.delay(300)}>
        <Tarjeta tono="verde" style={estilos.llamado}>
          <Texto variante="subtitulo">Empieza en segundos</Texto>
          <Texto variante="pequeno" color={colores.carbon}>
            Entra con tu correo, Google o Facebook.
          </Texto>
          <Boton titulo="Crear cuenta" flecha onPress={() => router.push('/registro')} />
          <Boton titulo="Ya tengo cuenta" variante="claro" onPress={() => router.push('/login')} />
        </Tarjeta>
      </Animated.View>
    </Pantalla>
  );
}

const estilos = StyleSheet.create({
  marca: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 8 },
  logo: { width: 44, height: 44, borderRadius: 14, backgroundColor: colores.oliva, alignItems: 'center', justifyContent: 'center' },
  textos: { gap: 10, marginTop: 20 },
  ejemplos: { flexDirection: 'row', gap: 10, marginTop: 8 },
  ejemplo: { flex: 1, gap: 10, paddingVertical: 20 },
  llamado: { gap: 12, padding: 20 },
});
