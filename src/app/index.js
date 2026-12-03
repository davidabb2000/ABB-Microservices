import { ActivityIndicator, View } from 'react-native';
import { Redirect } from 'expo-router';
import { useSesion } from '../contexto/Sesion';
import { colores } from '../tema';

/** Punto de entrada: manda a la app o a la bienvenida según haya sesión. */
export default function Inicio() {
  const { cargando, token } = useSesion();

  if (cargando) {
    return (
      <View style={{ flex: 1, backgroundColor: colores.fondo, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator color={colores.carbon} />
      </View>
    );
  }
  return <Redirect href={token ? '/personas' : '/bienvenida'} />;
}
