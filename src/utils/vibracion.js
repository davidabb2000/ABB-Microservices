import { Platform } from 'react-native';
import * as Haptics from 'expo-haptics';

// Pequeñas vibraciones (haptics) que dan sensación de app nativa.
// En la web no existen, por eso se ignoran.
const disponible = Platform.OS !== 'web';

export const vibracion = {
  toque: () => disponible && Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {}),
  seleccion: () => disponible && Haptics.selectionAsync().catch(() => {}),
  exito: () =>
    disponible && Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {}),
  error: () =>
    disponible && Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {}),
  aviso: () =>
    disponible && Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => {}),
};
