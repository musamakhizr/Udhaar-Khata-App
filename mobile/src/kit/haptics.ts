import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

/** A phone without a vibration motor, or with it switched off, simply stays quiet. */
function quietly(work: () => Promise<void>) {
  if (Platform.OS !== 'web') work().catch(() => undefined);
}

export const haptics = {
  tap: () => quietly(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)),
  choose: () => quietly(() => Haptics.selectionAsync()),
  success: () => quietly(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)),
  warning: () => quietly(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning)),
};
