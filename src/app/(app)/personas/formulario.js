import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Pantalla } from '../../../componentes/Pantalla';
import { Encabezado } from '../../../componentes/Encabezado';
import { Texto } from '../../../componentes/Texto';
import { Campo } from '../../../componentes/Campo';
import { Boton } from '../../../componentes/Boton';
import { Tarjeta } from '../../../componentes/Tarjeta';
import { Avatar } from '../../../componentes/Avatar';
import { Cargando } from '../../../componentes/Cargando';
import { personas } from '../../../api/gestion';
import { useAviso } from '../../../contexto/Aviso';
import { volver } from '../../../utils/navegacion';
import { calcularEdad, mascaraFecha } from '../../../utils/formatos';
import { validarFecha, validarTexto } from '../../../utils/validaciones';
import { colores } from '../../../tema';

/**
 * Ruta "/personas/formulario": crear una persona.
 * Ruta "/personas/formulario?id=5": editar la persona 5.
 */
export default function FormularioPersona() {
  const { id } = useLocalSearchParams();
  const esEdicion = Boolean(id);
  const avisar = useAviso();
  const [nombre, setNombre] = useState('');
  const [apellido, setApellido] = useState('');
  const [fecha, setFecha] = useState('');
  const [ciudad, setCiudad] = useState('');
  const [errores, setErrores] = useState({});
  const [cargando, setCargando] = useState(esEdicion); // al editar, primero se cargan los datos
  const [guardando, setGuardando] = useState(false);

  // Al editar: trae la persona y llena los campos
  useEffect(() => {
    if (!esEdicion) return;
    personas
      .obtener(id)
      .then((p) => {
        setNombre(p.nombre);
        setApellido(p.apellido);
        setFecha(p.fechaNacimiento);
        setCiudad(p.ciudad);
        setCargando(false);
      })
      .catch((e) => {
        avisar('error', e.message);
        volver();
      });
  }, []);

  async function guardar() {
    // 1. Validar los 4 campos
    const nuevosErrores = {
      nombre: validarTexto(nombre, 'El nombre', 60),
      apellido: validarTexto(apellido, 'El apellido', 60),
      fechaNacimiento: validarFecha(fecha),
      ciudad: validarTexto(ciudad, 'La ciudad', 60),
    };
    setErrores(nuevosErrores);
    if (nuevosErrores.nombre || nuevosErrores.apellido || nuevosErrores.fechaNacimiento || nuevosErrores.ciudad) return;

    // 2. Enviar al backend
    setGuardando(true);
    const datos = { nombre: nombre.trim(), apellido: apellido.trim(), fechaNacimiento: fecha, ciudad: ciudad.trim() };
    try {
      if (esEdicion) {
        await personas.actualizar(id, datos);
        avisar('exito', 'Cambios guardados');
        volver();
      } else {
        const nueva = await personas.crear(datos);
        avisar('exito', 'Persona creada. Ahora agrégale teléfonos y redes.');
        router.replace('/personas/' + nueva.id); // abre el detalle de la persona nueva
      }
    } catch (e) {
      if (e.tieneDetalles) setErrores(e.porCampo);
      else avisar('error', e.message);
    }
    setGuardando(false);
  }

  // Vista previa: se actualiza mientras escribes
  const nombreVista = (nombre + ' ' + apellido).trim() || 'Nueva persona';
  const edad = validarFecha(fecha) ? null : calcularEdad(fecha); // solo si la fecha es válida

  return (
    <Pantalla>
      <Encabezado titulo={esEdicion ? 'Editar persona' : 'Nueva persona'} />

      <Tarjeta tono="oscura" style={estilos.vista}>
        <Avatar nombre={nombreVista} tamano={56} />
        <View style={estilos.flex}>
          <Texto variante="subtitulo" color={colores.blanco} numberOfLines={1}>{nombreVista}</Texto>
          <Texto variante="pequeno">{ciudad || 'Ciudad'}</Texto>
        </View>
        {edad !== null ? (
          <Texto variante="numero" color={colores.oliva}>{edad} años</Texto>
        ) : null}
      </Tarjeta>

      {cargando ? (
        <Cargando />
      ) : (
        <>
          <Campo etiqueta="Nombre" icono="person-outline" placeholder="Ej. María José" value={nombre} onChangeText={setNombre} error={errores.nombre} />
          <Campo etiqueta="Apellido" icono="person-outline" placeholder="Ej. Peñaloza Gómez" value={apellido} onChangeText={setApellido} error={errores.apellido} />
          <Campo
            etiqueta="Fecha de nacimiento"
            icono="calendar-outline"
            placeholder="AAAA-MM-DD"
            value={fecha}
            onChangeText={(texto) => setFecha(mascaraFecha(texto))} // pone los guiones solos
            error={errores.fechaNacimiento}
            ayuda="La edad se calcula automáticamente"
            keyboardType="number-pad"
            maxLength={10}
          />
          <Campo etiqueta="Ciudad" icono="location-outline" placeholder="Ej. Bogotá" value={ciudad} onChangeText={setCiudad} error={errores.ciudad} />
          <Boton titulo={esEdicion ? 'Guardar cambios' : 'Crear persona'} flecha cargando={guardando} onPress={guardar} />
        </>
      )}
    </Pantalla>
  );
}

const estilos = StyleSheet.create({
  vista: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  flex: { flex: 1 },
});
