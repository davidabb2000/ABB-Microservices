import { Easing, FadeIn, FadeInDown, FadeOut, FadeOutUp, FadeInUp, LinearTransition, SlideInDown, SlideOutDown } from 'react-native-reanimated';

// Animaciones de toda la app: simples y fluidas.
// Solo aparecer/desvanecer con un pequeño desplazamiento, ~250 ms y curva suave.
// Si quieres cambiar la "sensación" de la app, cambia estos valores.

export const DURACION = 260;
export const CURVA = Easing.out(Easing.cubic);

/** Aparecer subiendo un poco. `orden` escalona listas (máx. 6 pasos de 40 ms). */
export const entrada = (orden = 0) =>
  FadeInDown.duration(DURACION)
    .delay(Math.min(orden, 6) * 40)
    .easing(CURVA);

/** Aparecer sin desplazamiento */
export const aparecer = FadeIn.duration(DURACION).easing(CURVA);

/** Desaparecer */
export const desaparecer = FadeOut.duration(180);

/** Reacomodo de elementos de una lista cuando uno entra o sale */
export const reacomodo = LinearTransition.duration(DURACION).easing(CURVA);

/** Hoja inferior */
export const hojaEntrada = SlideInDown.duration(300).easing(CURVA);
export const hojaSalida = SlideOutDown.duration(220);

/** Aviso superior (toast) */
export const avisoEntrada = FadeInUp.duration(DURACION).easing(CURVA);
export const avisoSalida = FadeOutUp.duration(200);

/** Configuración de withTiming para presionar, deslizar indicadores, etc. */
export const tiempo = (duracion = 180) => ({ duration: duracion, easing: CURVA });
