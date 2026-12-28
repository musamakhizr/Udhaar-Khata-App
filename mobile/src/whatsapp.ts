import { Linking } from 'react-native';

/** Opens WhatsApp with the message typed in. Without a number the person chooses the chat. They always press send themselves. */
export function openWhatsApp(message: string, number = ''): Promise<void> {
  return Linking.openURL(`https://wa.me/${number}?text=${encodeURIComponent(message)}`);
}
