import { createContext, useContext, useEffect, useState } from 'react';
import { establecerToken, alSesionExpirada } from '../api/cliente';
import { guardar, leer, borrar } from '../utils/almacen';
import { useAviso } from './Aviso';

// Sesión del usuario: guarda el token (JWT) y los datos de la cuenta,
// y los comparte con todas las pantallas.
// Uso en cualquier pantalla:
//   const { token, cuenta, abrirSesion, cerrarSesion } = useSesion();

const SesionContexto = createContext(null);

export function ProveedorSesion({ children }) {
  const [cargando, setCargando] = useState(true); // true mientras se lee la sesión guardada
  const [token, setToken] = useState(null);
  const [cuenta, setCuenta] = useState(null);
  const avisar = useAviso();

  /** Se llama después del login (o de Google/Facebook) con la respuesta { token, cuenta } */
  async function abrirSesion(respuesta) {
    establecerToken(respuesta.token); // el cliente HTTP lo envía en cada petición
    await guardar('token', respuesta.token); // se guarda para la próxima vez que abras la app
    await guardar('cuenta', JSON.stringify(respuesta.cuenta));
    setToken(respuesta.token);
    setCuenta(respuesta.cuenta);
  }

  async function cerrarSesion() {
    establecerToken(null);
    await borrar('token');
    await borrar('cuenta');
    setToken(null);
    setCuenta(null);
  }

  // Al abrir la app: recupera la sesión guardada (si existe)
  useEffect(() => {
    async function recuperar() {
      const tokenGuardado = await leer('token');
      const cuentaGuardada = await leer('cuenta');
      if (tokenGuardado) {
        establecerToken(tokenGuardado);
        setToken(tokenGuardado);
        setCuenta(JSON.parse(cuentaGuardada));
      }
      setCargando(false);
    }
    recuperar();
  }, []);

  // Si el backend responde 401 (el token venció), se cierra la sesión
  useEffect(() => {
    alSesionExpirada(() => {
      cerrarSesion();
      avisar('info', 'Tu sesión expiró. Inicia sesión de nuevo.');
    });
  });

  return (
    <SesionContexto.Provider value={{ cargando, token, cuenta, abrirSesion, cerrarSesion }}>
      {children}
    </SesionContexto.Provider>
  );
}

export function useSesion() {
  return useContext(SesionContexto);
}
