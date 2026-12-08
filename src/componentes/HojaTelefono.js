import { useEffect, useState } from 'react';
import { Alert, StyleSheet, Switch, View } from 'react-native';
import { HojaInferior } from './HojaInferior';
import { Campo } from './Campo';
import { Chip } from './Chip';
import { Boton } from './Boton';
import { Texto } from './Texto';
import { telefonos } from '../api/gestion';
import { useAviso } from '../contexto/Aviso';
import { validarTelefono } from '../utils/validaciones';
import { TIPOS_TELEFONO, iconoTelefono } from '../utils/iconos';
import { colores } from '../tema';

/**
 * Formulario de un teléfono dentro de una hoja inferior.
 * - Sin `telefono`: crea uno nuevo para la persona `usuarioId`.
 * - Con `telefono`: lo edita y permite eliminarlo.
 * `onListo` se llama después de guardar o eliminar (la pantalla recarga los datos).
 */
export function HojaTelefono({ visible, usuarioId, telefono, onCerrar, onListo }) {
  const avisar = useAviso();
  const [numero, setNumero] = useState('');
  const [tipo, setTipo] = useState('Celular');
  const [activo, setActivo] = useState(true);
  const [error, setError] = useState(null);
  const [guardando, setGuardando] = useState(false);

  // Cada vez que se abre la hoja, llena el formulario (o lo deja limpio si es nuevo)
  useEffect(() => {
    if (visible) {
      setNumero(telefono ? telefono.numero : '');
      setTipo(telefono ? telefono.tipo : 'Celular');
      setActivo(telefono ? telefono.activo : true);
      setError(null);
    }
  }, [visible, telefono]);

  async function guardar() {
    const mensaje = validarTelefono(numero);
    if (mensaje) {
      setError(mensaje);
      return;
    }
    setGuardando(true);
    try {
      const datos = { numero: numero.trim(), tipo, activo };
      if (telefono) {
        await telefonos.actualizar(telefono.id, datos);
      } else {
        await telefonos.crear({ ...datos, usuarioId });
      }
      avisar('exito', telefono ? 'Teléfono actualizado' : 'Teléfono agregado');
      onListo();
    } catch (e) {
      setError(e.porCampo.numero || e.message);
    }
    setGuardando(false);
  }

  function eliminar() {
    // Alert nativo de iOS para confirmar
    Alert.alert('¿Eliminar teléfono?', 'Se eliminará el número ' + telefono.numero, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Eliminar',
        style: 'destructive',
        onPress: async () => {
          try {
            await telefonos.eliminar(telefono.id);
            avisar('exito', 'Teléfono eliminado');
            onListo();
          } catch (e) {
            avisar('error', e.message);
          }
        },
      },
    ]);
  }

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
        onChangeText={setNumero}
        error={error}
        keyboardType="phone-pad"
        maxLength={16}
      />

      <Texto variante="pequeno">Tipo</Texto>
      <View style={estilos.fila}>
        {TIPOS_TELEFONO.map((t) => (
          <Chip key={t} texto={t} icono={iconoTelefono[t]} activo={tipo === t} onPress={() => setTipo(t)} />
        ))}
      </View>

      <View style={estilos.activo}>
        <Texto variante="fuerte">Teléfono activo</Texto>
        <Switch value={activo} onValueChange={setActivo} trackColor={{ true: colores.oliva }} />
      </View>

      <Boton titulo={telefono ? 'Guardar cambios' : 'Agregar teléfono'} flecha cargando={guardando} onPress={guardar} />
      {telefono ? <Boton titulo="Eliminar teléfono" icono="trash-outline" variante="peligro" onPress={eliminar} /> : null}
    </HojaInferior>
  );
}

const estilos = StyleSheet.create({
  fila: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  activo: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colores.blanco,
    borderRadius: 18,
    padding: 16,
  },
});
