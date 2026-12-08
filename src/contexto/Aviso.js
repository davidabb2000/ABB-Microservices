import { createContext, useCallback, useContext, useRef, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { FadeInUp, FadeOutUp } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Texto } from '../componentes/Texto';
import { colores } from '../tema';

// Avisos que bajan desde arriba de la pantalla ("toast").
// Uso en cualquier pantalla:
//   const avisar = useAviso();
//   avisar('exito', 'Persona creada');      tipos: 'exito', 'error', 'info'

const AvisoContexto = createContext(null);

const ICONOS = {
  exito: { nombre: 'checkmark', fondo: colores.oliva },
  error: { nombre: 'alert', fondo: colores.error },
  info: { nombre: 'information', fondo: colores.avellana },
};

export function ProveedorAviso({ children }) {
  const [aviso, setAviso] = useState(null);
  const temporizador = useRef(null);
  const insets = useSafeAreaInsets(); // espacio del notch del iPhone

  // useCallback hace que la función sea siempre la misma (las pantallas la usan en useEffect)
  const avisar = useCallback((tipo, texto) => {
    clearTimeout(temporizador.current); // un aviso nuevo reemplaza al anterior
    setAviso({ tipo, texto, id: Date.now() });
    temporizador.current = setTimeout(() => setAviso(null), 3500); // se oculta a los 3,5 s
  }, []);

  return (
    <AvisoContexto.Provider value={avisar}>
      {children}
      {aviso ? (
        <Animated.View
          key={aviso.id}
          entering={FadeInUp}
          exiting={FadeOutUp}
          style={[estilos.contenedor, { top: insets.top + 8 }]}
        >
          <Pressable style={estilos.aviso} onPress={() => setAviso(null)}>
            <View style={[estilos.icono, { backgroundColor: ICONOS[aviso.tipo].fondo }]}>
              <Ionicons name={ICONOS[aviso.tipo].nombre} size={16} color={colores.carbon} />
            </View>
            <Texto variante="cuerpo" color={colores.blanco} style={estilos.texto}>
              {aviso.texto}
            </Texto>
          </Pressable>
        </Animated.View>
      ) : null}
    </AvisoContexto.Provider>
  );
}

export function useAviso() {
  return useContext(AvisoContexto);
}

const estilos = StyleSheet.create({
  contenedor: { position: 'absolute', left: 16, right: 16 },
  aviso: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colores.carbon,
    borderRadius: 24,
    padding: 12,
  },
  icono: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  texto: { flex: 1 },
});
