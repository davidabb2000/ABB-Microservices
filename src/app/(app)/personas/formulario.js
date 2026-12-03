import { useEffect, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import Animated from 'react-native-reanimated';
import { entrada, aparecer, desaparecer } from '../../../tema/animaciones';
import { Ionicons } from '@expo/vector-icons';
import { Pantalla } from '../../../componentes/Pantalla';
import { Encabezado } from '../../../componentes/Encabezado';
import { Texto } from '../../../componentes/Texto';
import { Campo } from '../../../componentes/Campo';
import { Boton } from '../../../componentes/Boton';
import { Tarjeta } from '../../../componentes/Tarjeta';
import { Avatar } from '../../../componentes/Avatar';
import { Bloque } from '../../../componentes/Esqueleto';
import { ServidorDespertando, useEsperaLarga } from '../../../componentes/ServidorDespertando';
import { volver } from '../../../utils/navegacion';
import { personas } from '../../../api/gestion';
import { useAviso } from '../../../contexto/Aviso';
import { calcularEdad, mascaraFecha } from '../../../utils/formatos';
import { validarFecha, validarTexto } from '../../../utils/validaciones';
import { colores, radios, espacio } from '../../../tema';

const VACIO = { nombre: '', apellido: '', fechaNacimiento: '', ciudad: '' };

/** Crear persona (sin id) o editarla (con ?id=) */
export default function FormularioPersona() {
  const { id } = useLocalSearchParams();
  const edicion = Boolean(id);
  const avisar = useAviso();
  const [datos, setDatos] = useState(VACIO);
  const [errores, setErrores] = useState({});
  const [cargando, setCargando] = useState(edicion);
  const [guardando, setGuardando] = useState(false);
  const esperaLarga = useEsperaLarga(cargando || guardando);
  const refs = { apellido: useRef(null), fecha: useRef(null), ciudad: useRef(null) };

  useEffect(() => {
    if (!edicion) return;
    personas
      .obtener(id)
      .then((p) => setDatos({ nombre: p.nombre, apellido: p.apellido, fechaNacimiento: p.fechaNacimiento, ciudad: p.ciudad }))
      .catch((e) => {
        avisar('error', e.message, 'No se pudo cargar');
        volver();
      })
      .finally(() => setCargando(false));
  }, [edicion, id, avisar]);

  const cambiar = (campo, transformar) => (valor) => {
    setDatos((d) => ({ ...d, [campo]: transformar ? transformar(valor) : valor }));
    if (errores[campo]) setErrores((e) => ({ ...e, [campo]: null }));
  };

  const edad = validarFecha(datos.fechaNacimiento) ? null : calcularEdad(datos.fechaNacimiento);
  const nombreVista = `${datos.nombre} ${datos.apellido}`.trim() || 'Nueva persona';

  const guardar = async () => {
    const nuevos = {
      nombre: validarTexto(datos.nombre, 'El nombre', 60),
      apellido: validarTexto(datos.apellido, 'El apellido', 60),
      fechaNacimiento: validarFecha(datos.fechaNacimiento),
      ciudad: validarTexto(datos.ciudad, 'La ciudad', 60),
    };
    setErrores(nuevos);
    if (Object.values(nuevos).some(Boolean)) return;

    setGuardando(true);
    const cuerpo = {
      nombre: datos.nombre.trim(),
      apellido: datos.apellido.trim(),
      fechaNacimiento: datos.fechaNacimiento,
      ciudad: datos.ciudad.trim(),
    };
    try {
      if (edicion) {
        await personas.actualizar(id, cuerpo);
        avisar('exito', `${cuerpo.nombre} ${cuerpo.apellido}`, 'Cambios guardados');
        volver();
      } else {
        const nueva = await personas.crear(cuerpo);
        avisar('exito', 'Ahora agrégale teléfonos y redes.', 'Persona creada');
        router.replace(`/personas/${nueva.id}`);
      }
    } catch (e) {
      if (e.detalles.length) setErrores(e.porCampo);
      else avisar('error', e.message, 'No se pudo guardar');
    } finally {
      setGuardando(false);
    }
  };

  return (
    <Pantalla>
      <Encabezado titulo={edicion ? 'Editar persona' : 'Nueva persona'} />

      {/* Vista previa que se actualiza mientras escribes */}
      <Tarjeta tono="oscura" rayas orden={0} style={estilos.vista}>
        <Avatar nombre={nombreVista} tamano={56} oscuro={false} />
        <View style={estilos.flex}>
          <Texto variante="subtitulo" color={colores.blanco} numberOfLines={1}>
            {nombreVista}
          </Texto>
          <Texto variante="pequeno" color="rgba(255,255,255,0.65)" numberOfLines={1}>
            {datos.ciudad.trim() || 'Ciudad'}
          </Texto>
        </View>
        {edad !== null ? (
          <Animated.View entering={aparecer} exiting={desaparecer} style={estilos.edad}>
            <Texto variante="numero" color={colores.oliva}>
              {edad}
            </Texto>
            <Texto variante="diminuto" color="rgba(255,255,255,0.65)">
              años
            </Texto>
          </Animated.View>
        ) : null}
      </Tarjeta>

      <ServidorDespertando visible={esperaLarga} />

      {cargando ? (
        <View style={estilos.formulario}>
          {[0, 1, 2, 3].map((i) => (
            <Bloque key={i} alto={54} redondo={radios.md} />
          ))}
        </View>
      ) : (
        <Animated.View entering={entrada(1)} style={estilos.formulario}>
          <Campo
            etiqueta="Nombre"
            icono="person-outline"
            placeholder="Ej. María José"
            value={datos.nombre}
            onChangeText={cambiar('nombre')}
            error={errores.nombre}
            autoCapitalize="words"
            returnKeyType="next"
            onSubmitEditing={() => refs.apellido.current?.focus()}
          />
          <Campo
            ref={refs.apellido}
            etiqueta="Apellido"
            icono="person-outline"
            placeholder="Ej. Peñaloza Gómez"
            value={datos.apellido}
            onChangeText={cambiar('apellido')}
            error={errores.apellido}
            autoCapitalize="words"
            returnKeyType="next"
            onSubmitEditing={() => refs.fecha.current?.focus()}
          />
          <Campo
            ref={refs.fecha}
            etiqueta="Fecha de nacimiento"
            icono="calendar-outline"
            placeholder="AAAA-MM-DD"
            value={datos.fechaNacimiento}
            onChangeText={cambiar('fechaNacimiento', mascaraFecha)}
            error={errores.fechaNacimiento}
            ayuda="La edad se calcula automáticamente"
            keyboardType="number-pad"
            maxLength={10}
          />
          <Campo
            ref={refs.ciudad}
            etiqueta="Ciudad"
            icono="location-outline"
            placeholder="Ej. Bogotá"
            value={datos.ciudad}
            onChangeText={cambiar('ciudad')}
            error={errores.ciudad}
            autoCapitalize="words"
            returnKeyType="done"
            onSubmitEditing={guardar}
          />
          <View style={estilos.nota}>
            <Ionicons name="information-circle-outline" size={16} color={colores.textoSuave} />
            <Texto variante="pequeno" style={estilos.flex}>
              {edicion
                ? 'Los teléfonos y perfiles se editan desde el detalle.'
                : 'Después de crearla podrás agregarle teléfonos y perfiles sociales.'}
            </Texto>
          </View>
          <Boton titulo={edicion ? 'Guardar cambios' : 'Crear persona'} flecha cargando={guardando} onPress={guardar} />
        </Animated.View>
      )}
    </Pantalla>
  );
}

const estilos = StyleSheet.create({
  flex: { flex: 1 },
  vista: { flexDirection: 'row', alignItems: 'center', gap: espacio.md, paddingVertical: espacio.xl },
  edad: { alignItems: 'flex-end' },
  formulario: { gap: espacio.md },
  nota: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 4 },
});
