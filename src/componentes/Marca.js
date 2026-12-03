import { StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colores } from '../tema';

/** Marca de la app: cuadro verde redondeado con un ícono de personas */
export function Marca({ tamano = 44 }) {
  return (
    <View style={[estilos.marca, { width: tamano, height: tamano, borderRadius: tamano * 0.32 }]}>
      <Ionicons name="people" size={tamano * 0.52} color={colores.carbon} />
    </View>
  );
}

const estilos = StyleSheet.create({
  marca: { backgroundColor: colores.oliva, alignItems: 'center', justifyContent: 'center' },
});
