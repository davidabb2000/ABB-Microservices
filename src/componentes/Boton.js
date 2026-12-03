import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Presionable } from './Presionable';
import { Texto } from './Texto';
import { colores, radios, espacio } from '../tema';

const VARIANTES = {
  oscuro: { fondo: colores.carbon, texto: colores.blanco, circulo: colores.blanco, flecha: colores.carbon },
  verde: { fondo: colores.oliva, texto: colores.carbon, circulo: colores.carbon, flecha: colores.blanco },
  claro: { fondo: colores.blanco, texto: colores.carbon, circulo: colores.carbon, flecha: colores.blanco },
  peligro: { fondo: colores.errorSuave, texto: colores.error, circulo: colores.error, flecha: colores.blanco },
};

/**
 * Botón píldora del diseño. Con `flecha` muestra el círculo con ↗ al final.
 * <Boton titulo="Entrar" onPress={...} cargando={enviando} />
 */
export function Boton({
  titulo,
  onPress,
  variante = 'oscuro',
  icono,
  flecha = false,
  cargando = false,
  deshabilitado = false,
  borde = false,
  style,
}) {
  const v = VARIANTES[variante] || VARIANTES.oscuro;
  const inactivo = deshabilitado || cargando;

  return (
    <Presionable
      onPress={onPress}
      disabled={inactivo}
      accessibilityRole="button"
      accessibilityLabel={titulo}
      accessibilityState={{ disabled: inactivo, busy: cargando }}
      style={[
        estilos.boton,
        { backgroundColor: v.fondo, opacity: deshabilitado ? 0.45 : 1 },
        flecha && !cargando && estilos.conFlecha,
        borde && estilos.borde,
        style,
      ]}
    >
      <View style={estilos.contenido}>
        {cargando ? (
          <ActivityIndicator color={v.texto} />
        ) : (
          <>
            {icono ? <Ionicons name={icono} size={19} color={v.texto} /> : null}
            <Texto variante="boton" color={v.texto}>
              {titulo}
            </Texto>
          </>
        )}
      </View>
      {flecha && !cargando ? (
        <View style={[estilos.circulo, { backgroundColor: v.circulo }]}>
          <Ionicons name="arrow-up-outline" size={18} color={v.flecha} style={estilos.diagonal} />
        </View>
      ) : null}
    </Presionable>
  );
}

const estilos = StyleSheet.create({
  boton: {
    minHeight: 54,
    borderRadius: radios.pildora,
    paddingHorizontal: espacio.xl,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  conFlecha: { paddingRight: 6, justifyContent: 'space-between', paddingLeft: espacio.xl },
  borde: { borderWidth: 1, borderColor: colores.borde },
  contenido: { flexDirection: 'row', alignItems: 'center', gap: espacio.sm, flexShrink: 1 },
  circulo: { width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center' },
  diagonal: { transform: [{ rotate: '45deg' }] },
});
