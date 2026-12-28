import * as DocumentPicker from 'expo-document-picker';

/** In a browser the file goes to the downloads. */
export async function shareText(name: string, text: string, mimeType: string): Promise<void> {
  const url = URL.createObjectURL(new Blob([text], { type: mimeType }));
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function pickText(): Promise<string | null> {
  const result = await DocumentPicker.getDocumentAsync({ type: ['application/json', 'text/plain'], base64: false });
  return result.canceled ? null : ((await result.assets[0]!.file?.text()) ?? null);
}
