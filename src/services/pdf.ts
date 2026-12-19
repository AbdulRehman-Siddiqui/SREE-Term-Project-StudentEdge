import { Directory, File } from 'expo-file-system';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { Platform } from 'react-native';

export type SaveResult = 'saved' | 'shared' | 'printed' | 'cancelled';

/**
 * Saves an HTML document to the device as a PDF.
 * Android: renders the PDF, asks the user for a folder (e.g. Downloads) and writes it there;
 * if folder access is refused, falls back to the share sheet ("Save to Files/Drive").
 * Web: opens the browser print dialog, where "Save as PDF" is available.
 */
export async function savePdfToDevice(html: string, fileName: string): Promise<SaveResult> {
  if (Platform.OS === 'web') {
    await Print.printAsync({ html });
    return 'printed';
  }
  const { uri } = await Print.printToFileAsync({ html });
  const pdf = new File(uri);
  try {
    const folder = await Directory.pickDirectoryAsync();
    const target = folder.createFile(fileName, 'application/pdf');
    await target.write(await pdf.bytes());
    return 'saved';
  } catch (e) {
    if (/cancel/i.test(String((e as Error)?.message ?? e))) return 'cancelled';
    if (await Sharing.isAvailableAsync()) {
      await Sharing.shareAsync(uri, { mimeType: 'application/pdf', dialogTitle: fileName, UTI: 'com.adobe.pdf' });
      return 'shared';
    }
    throw e;
  }
}
