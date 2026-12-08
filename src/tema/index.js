// Tema visual de la app (estilo "homai").
// Todos los colores, fuentes y tamaños salen de aquí: si cambias un valor,
// cambia en todas las pantallas.

export const colores = {
  carbon: '#282828', // color principal: texto, barra, botones oscuros
  blanco: '#FFFFFF', // tarjetas
  fondo: '#F7F7F7', // fondo de las pantallas
  oliva: '#CBD77D', // acento principal
  avellana: '#E6CA9A', // acento cálido
  olivaSuave: '#EEF2D6', // fondo claro verde
  olivaOscuro: '#7F8B2E', // verde que se lee bien sobre blanco
  avellanaSuave: '#F8EEDC', // fondo claro cálido
  avellanaOscuro: '#9C7A3C',
  textoSuave: '#8C8C8C', // textos secundarios
  borde: '#E4E4E4',
  error: '#E5484D',
  errorSuave: '#FDEDED',
  exito: '#5C8A2E',
};

// Nombres de la fuente Sora que se cargan en src/app/_layout.js
export const fuentes = {
  ligera: 'Sora_300Light',
  regular: 'Sora_400Regular',
  media: 'Sora_500Medium',
  negrita: 'Sora_600SemiBold',
};

// Estilos de texto. Se usan con <Texto variante="titulo">
export const tipografia = {
  gigante: { fontFamily: fuentes.ligera, fontSize: 42, color: colores.carbon },
  numero: { fontFamily: fuentes.ligera, fontSize: 28, color: colores.carbon },
  titulo: { fontFamily: fuentes.negrita, fontSize: 26, color: colores.carbon },
  subtitulo: { fontFamily: fuentes.negrita, fontSize: 17, color: colores.carbon },
  cuerpo: { fontFamily: fuentes.regular, fontSize: 15, color: colores.carbon },
  fuerte: { fontFamily: fuentes.negrita, fontSize: 15, color: colores.carbon },
  pequeno: { fontFamily: fuentes.regular, fontSize: 13, color: colores.textoSuave },
  boton: { fontFamily: fuentes.negrita, fontSize: 15 },
};
