import { whatsappNumber } from '../domain/messages';
import { useToast } from '../kit/components/Feedback';
import { openWhatsApp } from '../whatsapp';

export function useSendMessage() {
  const toast = useToast();
  return (message: string, phone: string) => {
    openWhatsApp(message, whatsappNumber(phone)).catch(() => toast({ tone: 'bad', text: 'WhatsApp could not be opened.' }));
  };
}
