import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { HojaInferior } from './HojaInferior';
import { Campo } from './Campo';
import { Chip } from './Chip';
import { Boton } from './Boton';
import { Texto } from './Texto';
import { Interruptor } from './Interruptor';
import { telefonos as apiTelefonos } from '../api/gestion';
import { useAviso } from '../contexto/Aviso';
import { validarTelefono } from '../utils/validaciones';
import { TIPOS_TELEFONO, iconoTelefono } from '../utils/iconos';
import { colores, radios, espacio } from '../tema';

/**
 * Formulario de teléfono en una hoja inferior.
 * Sin `telefono` crea uno nuevo; con `telefono` lo edita y permite eliminarlo.
 */
export function HojaTelefono({ visible, usuarioId, telefono, onCerrar, onGuardado, onEliminar }) {
  const avisar = useAviso();
  const [numero, setNumero] = useState('');
  const [tipo, setTipo] = useState('Celular');
  const [activo, setActivo] = useState(true);
  const [error, setError] = useState(null);
  const [guardando, setGuardando] = useState(false);

  // Cada vez que se abre, carga los datos del teléfono (o deja el formulario limpio)
  useEffect(() => {
    if (!visible) return;
    setNumero(telefono?.numero ?? '');
    setTipo(telefono?.tipo ?? 'Celular');
    setActivo(telefono?.activo ?? true);
    setError(null);
  }, [visible, telefono]);

  const guardar = async () => {
    const e = validarTelefono(numero);
    setError(e);
    if (e) return;
    setGuardando(true);
    try {
      const datos = { numero: numero.trim(), tipo, activo };
      if (telefono) await apiTelefonos.actualizar(telefono.id, datos);
      else await apiTelefonos.crear({ ...datos, usuarioId });
      avisar('exito', `${tipo} ${numero.trim()}`, telefono ? 'Teléfono actualizado' : 'Teléfono agregado');
      onGuardado();
    } catch (err) {
      if (err.porCampo.numero) setError(err.porCampo.numero);
      else avisar('error', err.message, 'No se pudo guardar');
    } finally {
      setGuardando(false);
    }
  };

  return (
    <HojaInferior
      visible={visible}
      onCerrar={onCerrar}
      titulo={telefono ? 'Editar teléfono' : 'Nuevo teléfono'}
      subtitulo="Entre 7 y 15 dígitos, puede iniciar con +"
    >
      <Campo
        etiqueta="Número"
        icono={iconoTelefono[tipo]}
        placeholder="+573001234567"
        value={numero}
        onChangeText={(t) => {
          setNumero(t.replace(/[^\d+]/g, ''));
          if (error) setError(null);
        }}
        error={error}
        keyboardType="phone-pad"
        maxLength={16}
        autoFocus={!telefono}
      />
      <Texto variante="diminuto" style={estilos.etiqueta}>
        TIPO
      </Texto>
      <View style={estilos.tipos}>
        {TIPOS_TELEFONO.map((t) => (
          <Chip key={t} texto={t} icono={iconoTelefono[t]} activo={tipo === t} onPress={() => setTipo(t)} />
        ))}
      </View>
      <View style={estilos.activo}>
        <View style={estilos.flex}>
          <Texto variante="fuerte">Teléfono activo</Texto>
          <Texto variante="pequeno">Los inactivos se muestran en gris en el reporte</Texto>
        </View>
        <Interruptor valor={activo} onCambiar={setActivo} etiqueta="Teléfono activo" />
      </View>
      <Boton titulo={telefono ? 'Guardar cambios' : 'Agregar teléfono'} flecha cargando={guardando} onPress={guardar} />
      {telefono ? <Boton titulo="Eliminar teléfono" variante="peligro" icono="trash-outline" onPress={onEliminar} /> : null}
    </HojaInferior>
  );
}

const estilos = StyleSheet.create({
  etiqueta: { marginLeft: 6, marginTop: espacio.xs },
  tipos: { flexDirection: 'row', flexWrap: 'wrap', gap: espacio.sm },
  activo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: espacio.md,
    backgroundColor: colores.blanco,
    borderRadius: radios.md,
    padding: espacio.lg,
  },
  flex: { flex: 1, gap: 2 },
});
