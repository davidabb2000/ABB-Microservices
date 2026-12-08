import { useEffect, useState } from 'react';
import { Alert, Linking, StyleSheet, View } from 'react-native';
import { HojaInferior } from './HojaInferior';
import { Campo } from './Campo';
import { Chip } from './Chip';
import { Boton } from './Boton';
import { Texto } from './Texto';
import { perfilesSociales, redesSociales } from '../api/gestion';
import { useAviso } from '../contexto/Aviso';
import { validarUrl } from '../utils/validaciones';
import { iconoRed } from '../utils/iconos';
import { colores } from '../tema';

/**
 * Formulario de un perfil social dentro de una hoja inferior.
 * - Sin `perfil`: se elige la red (solo las que la persona aún no tiene) y la dirección.
 * - Con `perfil`: solo se cambia la dirección; además se puede abrir o eliminar.
 * `redesUsadas` son los ids de las redes donde la persona ya tiene perfil.
 */
export function HojaPerfil({ visible, usuarioId, perfil, redesUsadas, onCerrar, onListo }) {
  const avisar = useAviso();
  const [redes, setRedes] = useState([]); // catálogo de redes sociales
  const [redId, setRedId] = useState(null); // red elegida
  const [url, setUrl] = useState('');
  const [error, setError] = useState(null);
  const [guardando, setGuardando] = useState(false);

  // Cada vez que se abre: llena el formulario y, si es nuevo, carga el catálogo de redes
  useEffect(() => {
    if (!visible) return;
    setUrl(perfil ? perfil.urlPerfil : 'https://');
    setRedId(null);
    setError(null);
    if (!perfil) {
      redesSociales.listar().then(setRedes).catch((e) => avisar('error', e.message));
    }
  }, [visible, perfil, avisar]);

  // Una persona tiene máximo un perfil por red: se ocultan las redes que ya usa
  const disponibles = redes.filter((r) => !redesUsadas.includes(r.id));

  async function guardar() {
    if (!perfil && !redId) {
      setError('Elige una red social');
      return;
    }
    const mensaje = validarUrl(url);
    if (mensaje) {
      setError(mensaje);
      return;
    }
    setGuardando(true);
    try {
      if (perfil) {
        await perfilesSociales.actualizar(perfil.redSocialId, usuarioId, { urlPerfil: url.trim() });
      } else {
        await perfilesSociales.crear({ redSocialId: redId, usuarioId, urlPerfil: url.trim() });
      }
      avisar('exito', perfil ? 'Perfil actualizado' : 'Perfil agregado');
      onListo();
    } catch (e) {
      setError(e.porCampo.urlPerfil || e.message);
    }
    setGuardando(false);
  }

  function eliminar() {
    Alert.alert('¿Eliminar perfil?', 'Se quitará el perfil de ' + perfil.redSocial, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Eliminar',
        style: 'destructive',
        onPress: async () => {
          try {
            await perfilesSociales.eliminar(perfil.redSocialId, usuarioId);
            avisar('exito', 'Perfil eliminado');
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
      titulo={perfil ? perfil.redSocial : 'Nuevo perfil social'}
      subtitulo="Una persona tiene máximo un perfil por red"
    >
      {/* Solo al crear: elegir la red */}
      {!perfil ? (
        <>
          <Texto variante="pequeno">Red social</Texto>
          <View style={estilos.fila}>
            {disponibles.map((r) => (
              <Chip key={r.id} texto={r.nombre} icono={iconoRed(r.nombre)} activo={redId === r.id} onPress={() => setRedId(r.id)} />
            ))}
          </View>
          {redes.length > 0 && disponibles.length === 0 ? (
            <Texto variante="pequeno">Esta persona ya tiene perfil en todas las redes.</Texto>
          ) : null}
        </>
      ) : null}

      <Campo
        etiqueta="Dirección del perfil"
        icono="link-outline"
        value={url}
        onChangeText={setUrl}
        error={error}
        keyboardType="url"
        autoCapitalize="none"
        autoCorrect={false}
      />

      <Boton titulo={perfil ? 'Guardar cambios' : 'Agregar perfil'} flecha cargando={guardando} onPress={guardar} />

      {/* Solo al editar: abrir el perfil en el navegador o eliminarlo */}
      {perfil ? (
        <View style={estilos.fila}>
          <Boton titulo="Abrir" icono="open-outline" variante="claro" onPress={() => Linking.openURL(perfil.urlPerfil)} style={estilos.mitad} />
          <Boton titulo="Eliminar" icono="trash-outline" variante="peligro" onPress={eliminar} style={estilos.mitad} />
        </View>
      ) : null}
    </HojaInferior>
  );
}

const estilos = StyleSheet.create({
  fila: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  mitad: { flex: 1 },
});
