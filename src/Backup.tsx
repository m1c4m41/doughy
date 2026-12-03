import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import { exportData, importData } from './db';
import { confirmDestructive } from './ui';

async function shareOrDownload(json: string): Promise<string> {
  const name = `budget-backup-${new Date().toISOString().slice(0, 10)}.json`;
  const file = new File([json], name, { type: 'application/json' });
  const nav = navigator as Navigator & { canShare?: (d: object) => boolean };
  if (nav.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title: name });
      return 'Backup shared. Save it to Files or iCloud Drive.';
    } catch (e) {
      if (e instanceof DOMException && e.name === 'AbortError') return 'Backup cancelled.';
      // fall through to a plain download
    }
  }
  const url = URL.createObjectURL(file);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  return `Backup downloaded as ${name}.`;
}

export default function Backup({ onChanged }: { onChanged: () => void }) {
  const [status, setStatus] = useState('');

  const doExport = async () => {
    try {
      setStatus(await shareOrDownload(await exportData()));
    } catch (e) {
      setStatus(e instanceof Error ? e.message : String(e));
    }
  };

  const doRestore = async () => {
    try {
      const pick = await DocumentPicker.getDocumentAsync({ type: ['application/json', '*/*'], copyToCacheDirectory: true });
      if (pick.canceled) return;
      const text = await (pick.assets[0].file as Blob).text();
      confirmDestructive(
        'Restore this backup?',
        'This replaces everything currently in the app with the backup.',
        'Restore',
        async () => {
          try {
            const n = await importData(text);
            setStatus(`Restored ${n} transactions.`);
            onChanged();
          } catch (e) {
            setStatus(e instanceof Error ? e.message : String(e));
          }
        }
      );
    } catch (e) {
      setStatus(e instanceof Error ? e.message : String(e));
    }
  };

  return (
    <View style={styles.card}>
      <Text style={styles.bold}>Backup</Text>
      <Text style={styles.muted}>
        Your data lives only in this browser on this phone. Save a copy now and then. Bank connections are not
        included, so after a restore on a new device you would reconnect your bank.
      </Text>
      <Pressable style={styles.button} onPress={doExport}>
        <Text style={styles.buttonText}>Save backup</Text>
      </Pressable>
      <Pressable style={[styles.button, styles.secondary]} onPress={doRestore}>
        <Text style={styles.buttonText}>Restore from backup</Text>
      </Pressable>
      {status ? <Text style={styles.muted}>{status}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: '#fff', borderRadius: 12, padding: 14, gap: 8, marginTop: 16 },
  bold: { fontWeight: '600' },
  muted: { color: '#6b7280' },
  button: { backgroundColor: '#2f6fed', borderRadius: 10, padding: 14, alignItems: 'center' },
  secondary: { backgroundColor: '#475569' },
  buttonText: { color: '#fff', fontWeight: '600' },
});
