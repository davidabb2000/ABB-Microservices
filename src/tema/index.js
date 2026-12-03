// Tema visual de la app, inspirado en el estilo "homai" (Behance).
// Todos los colores, fuentes, radios y espacios salen de aquí: si cambias
// un valor, cambia en todas las pantallas.

export const colores = {
  carbon: '#282828', // Lunar Shadow: color principal (texto, barra, botones oscuros)
  blanco: '#FFFFFF', // Clean White: tarjetas
  fondo: '#F7F7F7', // Gray Whisper: fondo de las pantallas
  oliva: '#CBD77D', // Gentle Olive: acento principal (acciones, activo)
  avellana: '#E6CA9A', // Winter Hazel: acento cálido (detalles, insignias)

  olivaSuave: 'rgba(203, 215, 125, 0.22)',
  olivaOscuro: '#7F8B2E', // oliva legible sobre blanco
  avellanaSuave: 'rgba(230, 202, 154, 0.28)',
  avellanaOscuro: '#9C7A3C',
  texto: '#282828',
  textoSuave: '#8C8C8C',
  textoTenue: '#B5B5B5',
  borde: '#EDEDED',
  bordeFuerte: '#DADADA',
  error: '#E5484D',
  errorSuave: '#FDEDED',
  exito: '#5C8A2E',
  fondoOscuroSuave: '#3A3A3A',
  velo: 'rgba(20, 20, 20, 0.45)',
};

export const fuentes = {
  ligera: 'Sora_300Light', // números grandes (edad, totales)
  regular: 'Sora_400Regular',
  media: 'Sora_500Medium',
  seminegrita: 'Sora_600SemiBold',
};

export const radios = {
  sm: 12,
  md: 18,
  lg: 24, // tarjetas
  xl: 32,
  pildora: 999,
};

export const espacio = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 28,
};

// Sombra muy suave: en el diseño casi no hay sombras, el contraste lo da el fondo gris
export const sombra = {
  shadowColor: '#000',
  shadowOpacity: 0.05,
  shadowRadius: 14,
  shadowOffset: { width: 0, height: 6 },
  elevation: 2,
};

// Estilos de texto reutilizables (se usan con el componente <Texto variante="..." />)
export const tipografia = {
  gigante: { fontFamily: fuentes.ligera, fontSize: 44, letterSpacing: -1.2, color: colores.texto },
  numero: { fontFamily: fuentes.ligera, fontSize: 30, letterSpacing: -0.6, color: colores.texto },
  titulo: { fontFamily: fuentes.seminegrita, fontSize: 26, letterSpacing: -0.5, color: colores.texto },
  subtitulo: { fontFamily: fuentes.seminegrita, fontSize: 17, letterSpacing: -0.2, color: colores.texto },
  cuerpo: { fontFamily: fuentes.regular, fontSize: 15, color: colores.texto },
  fuerte: { fontFamily: fuentes.seminegrita, fontSize: 15, color: colores.texto },
  pequeno: { fontFamily: fuentes.regular, fontSize: 13, color: colores.textoSuave },
  diminuto: { fontFamily: fuentes.media, fontSize: 11, color: colores.textoSuave, letterSpacing: 0.3 },
  boton: { fontFamily: fuentes.seminegrita, fontSize: 15, letterSpacing: -0.1 },
};
