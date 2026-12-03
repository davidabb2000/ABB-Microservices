import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { avisoEntrada, avisoSalida } from '../tema/animaciones';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Texto } from '../componentes/Texto';
import { colores, radios, espacio } from '../tema';
import { vibracion } from '../utils/vibracion';

// Avisos tipo "toast" que bajan desde arriba: éxito, error o información.
const AvisoContexto = createContext(null);

const ESTILOS = {
  exito: { icono: 'checkmark', fondo: colores.oliva, colorIcono: colores.carbon },
  error: { icono: 'alert', fondo: colores.error, colorIcono: colores.blanco },
  info: { icono: 'information', fondo: colores.avellana, colorIcono: colores.carbon },
};

export function ProveedorAviso({ children }) {
  const [aviso, setAviso] = useState(null);
  const temporizador = useRef(null);
  const insets = useSafeAreaInsets();

  const cerrar = useCallback(() => setAviso(null), []);

  const mostrar = useCallback((tipo, texto, titulo) => {
    clearTimeout(temporizador.current);
    setAviso({ id: Date.now(), tipo, texto, titulo });
    if (tipo === 'exito') vibracion.exito();
    else if (tipo === 'error') vibracion.error();
    else vibracion.aviso();
    temporizador.current = setTimeout(() => setAviso(null), tipo === 'error' ? 4500 : 3000);
  }, []);

  useEffect(() => () => clearTimeout(temporizador.current), []);

  const estilo = aviso ? ESTILOS[aviso.tipo] || ESTILOS.info : null;

  return (
    <AvisoContexto.Provider value={mostrar}>
      {children}
      {aviso && (
        <Animated.View
          key={aviso.id}
          entering={avisoEntrada}
          exiting={avisoSalida}
          style={[estilos.contenedor, { top: insets.top + espacio.sm }]}
          pointerEvents="box-none"
        >
          <Pressable onPress={cerrar} style={estilos.aviso} accessibilityRole="alert">
            <View style={[estilos.icono, { backgroundColor: estilo.fondo }]}>
              <Ionicons name={estilo.icono} size={16} color={estilo.colorIcono} />
            </View>
            <View style={estilos.textos}>
              {aviso.titulo ? (
                <Texto variante="fuerte" color={colores.blanco}>
                  {aviso.titulo}
                </Texto>
              ) : null}
              <Texto variante="pequeno" color="rgba(255,255,255,0.82)">
                {aviso.texto}
              </Texto>
            </View>
          </Pressable>
        </Animated.View>
      )}
    </AvisoContexto.Provider>
  );
}

/** const avisar = useAviso();  avisar('exito', 'Persona creada') */
export function useAviso() {
  return useContext(AvisoContexto);
}

const estilos = StyleSheet.create({
  contenedor: { position: 'absolute', left: espacio.lg, right: espacio.lg, zIndex: 1000 },
  aviso: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: espacio.md,
    backgroundColor: colores.carbon,
    borderRadius: radios.lg,
    paddingVertical: espacio.md,
    paddingHorizontal: espacio.md,
    shadowColor: '#000',
    shadowOpacity: 0.18,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 10 },
    elevation: 8,
  },
  icono: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  textos: { flex: 1, gap: 2 },
});
