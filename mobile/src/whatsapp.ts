import { Linking } from 'react-native';

/** Opens WhatsApp with the message typed in. The person chooses the chat and presses send. */
export function openWhatsApp(message: string): Promise<void> {
  return Linking.openURL(`https://wa.me/?text=${encodeURIComponent(message)}`);
}
