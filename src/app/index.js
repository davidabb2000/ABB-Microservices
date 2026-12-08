import { Redirect } from 'expo-router';
import { useSesion } from '../contexto/Sesion';
import { Cargando } from '../componentes/Cargando';

/** Ruta "/": manda a la lista de personas si hay sesión, o a la bienvenida si no. */
export default function Inicio() {
  const { cargando, token } = useSesion();
  if (cargando) return <Cargando />;
  return <Redirect href={token ? '/personas' : '/bienvenida'} />;
}
