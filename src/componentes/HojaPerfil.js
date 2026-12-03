import { useEffect, useState } from 'react';
import { ActivityIndicator, Linking, StyleSheet, View } from 'react-native';
import { HojaInferior } from './HojaInferior';
import { Campo } from './Campo';
import { Chip } from './Chip';
import { Boton } from './Boton';
import { Texto } from './Texto';
import { perfilesSociales, redesSociales } from '../api/gestion';
import { useAviso } from '../contexto/Aviso';
import { validarUrl } from '../utils/validaciones';
import { iconoRed } from '../utils/iconos';
import { colores, espacio } from '../tema';

/**
 * Formulario de perfil social en una hoja inferior.
 * Nuevo: se elige la red (solo las que la persona aún no tiene) y la dirección.
 * Edición: solo cambia la dirección; además se puede abrir o eliminar.
 */
export function HojaPerfil({ visible, usuarioId, perfil, redesUsadas = [], onCerrar, onGuardado, onEliminar }) {
  const avisar = useAviso();
  const [redes, setRedes] = useState(null);
  const [redId, setRedId] = useState(null);
  const [url, setUrl] = useState('');
  const [errores, setErrores] = useState({});
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    if (!visible) return;
    setUrl(perfil?.urlPerfil ?? 'https://');
    setRedId(perfil?.redSocialId ?? null);
    setErrores({});
    if (!perfil) {
      setRedes(null);
      redesSociales
        .listar()
        .then(setRedes)
        .catch((e) => {
          setRedes([]);
          avisar('error', e.message, 'No se cargaron las redes');
        });
    }
  }, [visible, perfil, avisar]);

  const disponibles = (redes ?? []).filter((r) => !redesUsadas.includes(r.id));

  const guardar = async () => {
    const nuevos = { redSocialId: perfil || redId ? null : 'Elige una red social', urlPerfil: validarUrl(url) };
    setErrores(nuevos);
    if (nuevos.redSocialId || nuevos.urlPerfil) return;
    setGuardando(true);
    try {
      if (perfil) {
        await perfilesSociales.actualizar(perfil.redSocialId, usuarioId, { urlPerfil: url.trim() });
      } else {
        await perfilesSociales.crear({ redSocialId: redId, usuarioId, urlPerfil: url.trim() });
      }
      avisar('exito', url.trim(), perfil ? 'Perfil actualizado' : 'Perfil agregado');
      onGuardado();
    } catch (err) {
      if (err.detalles.length) setErrores(err.porCampo);
      else avisar('error', err.message, 'No se pudo guardar');
    } finally {
      setGuardando(false);
    }
  };

  return (
    <HojaInferior
      visible={visible}
      onCerrar={onCerrar}
      titulo={perfil ? perfil.redSocial : 'Nuevo perfil social'}
      subtitulo={perfil ? 'Dirección del perfil' : 'Una persona tiene máximo un perfil por red'}
    >
      {!perfil ? (
        <>
          <Texto variante="diminuto" style={estilos.etiqueta}>
            RED SOCIAL
          </Texto>
          {redes === null ? (
            <ActivityIndicator color={colores.carbon} />
          ) : disponibles.length === 0 ? (
            <Texto variante="pequeno">
              Esta persona ya tiene perfil en todas las redes. Crea más redes en la pestaña Redes.
            </Texto>
          ) : (
            <View style={estilos.redes}>
              {disponibles.map((r) => (
                <Chip
                  key={r.id}
                  texto={r.nombre}
                  icono={iconoRed(r.nombre)}
                  activo={redId === r.id}
                  onPress={() => {
                    setRedId(r.id);
                    setErrores((e) => ({ ...e, redSocialId: null }));
                  }}
                />
              ))}
            </View>
          )}
          {errores.redSocialId ? (
            <Texto variante="pequeno" color={colores.error}>
              {errores.redSocialId}
            </Texto>
          ) : null}
        </>
      ) : null}

      <Campo
        etiqueta="Dirección del perfil"
        icono="link-outline"
        placeholder="https://..."
        value={url}
        onChangeText={(t) => {
          setUrl(t);
          if (errores.urlPerfil) setErrores((e) => ({ ...e, urlPerfil: null }));
        }}
        error={errores.urlPerfil}
        keyboardType="url"
        autoCapitalize="none"
        autoCorrect={false}
      />
      <Boton titulo={perfil ? 'Guardar cambios' : 'Agregar perfil'} flecha cargando={guardando} onPress={guardar} />
      {perfil ? (
        <View style={estilos.fila}>
          <Boton
            titulo="Abrir"
            icono="open-outline"
            variante="claro"
            onPress={() => Linking.openURL(perfil.urlPerfil).catch(() => {})}
            style={estilos.flex}
          />
          <Boton titulo="Eliminar" icono="trash-outline" variante="peligro" onPress={onEliminar} style={estilos.flex} />
        </View>
      ) : null}
    </HojaInferior>
  );
}

const estilos = StyleSheet.create({
  etiqueta: { marginLeft: 6 },
  redes: { flexDirection: 'row', flexWrap: 'wrap', gap: espacio.sm },
  fila: { flexDirection: 'row', gap: espacio.md },
  flex: { flex: 1 },
});
