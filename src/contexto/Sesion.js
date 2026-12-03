import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { establecerToken, alSesionExpirada } from '../api/cliente';
import { obtenerPerfil } from '../api/autenticacion';
import { guardar, leer, borrar } from '../utils/almacen';
import { useAviso } from './Aviso';

// Contexto de sesión: guarda el JWT en el Keychain del iPhone y lo comparte
// con todas las pantallas. useSesion() da: token, cuenta, abrirSesion, cerrarSesion...
const SesionContexto = createContext(null);

const CLAVE_TOKEN = 'sesion_token';
const CLAVE_CUENTA = 'sesion_cuenta';

/** Lee el vencimiento (exp) del JWT sin verificar la firma: solo para no usar uno vencido */
function tokenVencido(token) {
  try {
    const base = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    const payload = JSON.parse(globalThis.atob(base.padEnd(Math.ceil(base.length / 4) * 4, '=')));
    return !payload.exp || payload.exp * 1000 <= Date.now();
  } catch {
    return true;
  }
}

export function ProveedorSesion({ children }) {
  const [estado, setEstado] = useState({ cargando: true, token: null, cuenta: null });
  const avisar = useAviso();
  // Correo y contraseña recién registrados: permiten entrar solo al verificar el código
  const credencialesPendientes = useRef(null);

  const cerrarSesion = useCallback(async () => {
    establecerToken(null);
    await Promise.all([borrar(CLAVE_TOKEN), borrar(CLAVE_CUENTA)]);
    setEstado({ cargando: false, token: null, cuenta: null });
  }, []);

  /** Recibe la respuesta de login / canje OAuth: { token, cuenta } */
  const abrirSesion = useCallback(async ({ token, cuenta }) => {
    establecerToken(token);
    await Promise.all([guardar(CLAVE_TOKEN, token), guardar(CLAVE_CUENTA, JSON.stringify(cuenta ?? null))]);
    credencialesPendientes.current = null;
    setEstado({ cargando: false, token, cuenta });
  }, []);

  const refrescarPerfil = useCallback(async () => {
    const cuenta = await obtenerPerfil();
    await guardar(CLAVE_CUENTA, JSON.stringify(cuenta));
    setEstado((e) => ({ ...e, cuenta }));
    return cuenta;
  }, []);

  // Al abrir la app: recupera la sesión guardada si el token sigue vigente
  useEffect(() => {
    (async () => {
      const [token, cuentaTexto] = await Promise.all([leer(CLAVE_TOKEN), leer(CLAVE_CUENTA)]);
      if (token && !tokenVencido(token)) {
        establecerToken(token);
        let cuenta = null;
        try {
          cuenta = JSON.parse(cuentaTexto);
        } catch {
          cuenta = null;
        }
        setEstado({ cargando: false, token, cuenta });
      } else {
        await cerrarSesion();
      }
    })();
  }, [cerrarSesion]);

  // Si el backend responde 401 (token vencido o inválido) se cierra la sesión
  useEffect(() => {
    alSesionExpirada(() => {
      cerrarSesion();
      avisar('info', 'Inicia sesión de nuevo para continuar.', 'Tu sesión expiró');
    });
  }, [cerrarSesion, avisar]);

  const valor = useMemo(
    () => ({ ...estado, abrirSesion, cerrarSesion, refrescarPerfil, credencialesPendientes }),
    [estado, abrirSesion, cerrarSesion, refrescarPerfil]
  );

  return <SesionContexto.Provider value={valor}>{children}</SesionContexto.Provider>;
}

export function useSesion() {
  return useContext(SesionContexto);
}
