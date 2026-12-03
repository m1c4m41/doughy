import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import { exportData, getData, importData } from './db';
import { exportItems, importItems } from './plaid';
import { confirmDestructive } from './ui';

async function shareOrDownload(json: string, name: string): Promise<string> {
  const file = new File([json], name, { type: 'application/json' });
  const nav = navigator as Navigator & { canShare?: (d: object) => boolean };
  if (nav.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file] }); // no title/text: iOS would save those as a second file
      return 'File shared. Save it to Files or iCloud Drive.';
    } catch (e) {
      if (e instanceof DOMException && e.name === 'AbortError') return 'Cancelled.';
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
  return `Downloaded ${name}.`;
}

/** What is in the app right now, so you can see a backup or restore holds everything. */
function contents() {
  const d = getData();
  return `${d.txns.length} transactions, ${d.envelopes.length} envelopes (${d.ledger.filter((l) => l.kind === 'envelope').length} shell hand-outs), ${d.bills.length} whale bills, ${d.goals.length} savings goals, and your city (${d.ownedDecor.length} items)`;
}

export default function Backup({ onChanged }: { onChanged: () => void }) {
  const [status, setStatus] = useState('');
  const day = new Date().toISOString().slice(0, 10);

  const doExport = async (withBank: boolean) => {
    try {
      let json = await exportData();
      if (withBank) {
        const parsed = JSON.parse(json);
        parsed.plaid = exportItems();
        json = JSON.stringify(parsed, null, 2);
      }
      const name = withBank ? `doughy-transfer-${day}.json` : `doughy-backup-${day}.json`;
      setStatus(`${await shareOrDownload(json, name)} Contains ${contents()}.`);
    } catch (e) {
      setStatus(e instanceof Error ? e.message : String(e));
    }
  };

  const doRestore = async () => {
    try {
      const pick = await DocumentPicker.getDocumentAsync({ type: ['application/json', '*/*'], copyToCacheDirectory: true });
      if (pick.canceled) return;
      const text = await (pick.assets[0].file as Blob).text();
      let plaid: unknown;
      try {
        plaid = JSON.parse(text).plaid;
      } catch {
        // importData reports the problem below
      }
      confirmDestructive(
        'Restore this file?',
        'This replaces everything currently in the app with the file.' +
          (Array.isArray(plaid) && plaid.length ? ' It also restores the bank connection.' : ''),
        'Restore',
        async () => {
          try {
            const n = await importData(text);
            const banks = importItems(plaid);
            void n;
            setStatus(`Restored ${contents()}${banks ? `, plus ${banks} bank connection${banks > 1 ? 's' : ''}` : ''}.`);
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
      <Text style={styles.bold}>Backup and transfer</Text>
      <Text style={styles.muted}>
        Your data lives only in this browser on this phone. Save a copy now and then.
      </Text>
      <Pressable style={styles.button} onPress={() => doExport(false)}>
        <Text style={styles.buttonText}>Save backup</Text>
      </Pressable>
      <Text style={styles.muted}>
        To move a bank connection made in Safari into the home-screen app, use the transfer file. It includes the
        connection key, so delete the file after you restore it.
      </Text>
      <Pressable style={[styles.button, styles.secondary]} onPress={() => doExport(true)}>
        <Text style={styles.buttonText}>Save transfer file (with bank connection)</Text>
      </Pressable>
      <Pressable style={[styles.button, styles.secondary]} onPress={doRestore}>
        <Text style={styles.buttonText}>Restore from file</Text>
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
