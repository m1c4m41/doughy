import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import { exportData, getData, importData } from './db';
import { exportItems, importItems } from './plaid';
import { confirmDestructive } from './ui';

const BUILD = '2026-12-03.4';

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
  return `${d.txns.length} transactions, ${d.envelopes.length} envelopes (${d.ledger.filter((l) => l.kind === 'envelope').length} fish hand-outs), ${d.bills.length} Mr. Bear bills, ${d.goals.length} savings goals, and your bakery (${d.ownedDecor.length} recipes and themes)`;
}

export default function Backup({ onChanged }: { onChanged: () => void }) {
  const [status, setStatus] = useState('');
  const [pasted, setPasted] = useState('');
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

  const restoreText = (text: string) => {
    let plaid: unknown;
    try {
      plaid = JSON.parse(text).plaid;
    } catch {
      // importData reports the problem below
    }
    confirmDestructive(
      'Restore this backup?',
      'This replaces everything currently in the app with the backup.' +
        (Array.isArray(plaid) && plaid.length ? ' It also restores the bank connection.' : ''),
      'Restore',
      async () => {
        try {
          await importData(text);
          const banks = importItems(plaid);
          setStatus(`Restored ${contents()}${banks ? `, plus ${banks} bank connection${banks > 1 ? 's' : ''}` : ''}.`);
          setPasted('');
          onChanged();
        } catch (e) {
          setStatus(`${e instanceof Error ? e.message : String(e)} (${text.length} characters read)`);
        }
      }
    );
  };

  const doRestore = async () => {
    try {
      const pick = await DocumentPicker.getDocumentAsync({ type: ['application/json', '*/*'], copyToCacheDirectory: true });
      if (pick.canceled) return;
      restoreText(await (pick.assets[0].file as Blob).text());
    } catch (e) {
      setStatus(e instanceof Error ? e.message : String(e));
    }
  };

  // No files at all: copy the transfer as text, paste it on the other side.
  const doCopy = async () => {
    let text = '';
    let n = 0;
    try {
      const parsed = JSON.parse(await exportData());
      parsed.plaid = exportItems();
      n = parsed.plaid.length;
      text = JSON.stringify(parsed);
      await navigator.clipboard.writeText(text);
      setStatus(`Copied. It holds ${contents()}, plus ${n} bank connection${n === 1 ? '' : 's'}. Paste it somewhere safe (Notes) and clear the clipboard after.`);
    } catch (e) {
      if (text) {
        // the browser refused the clipboard: show the text so it can be selected and copied by hand
        setPasted(text);
        setStatus(`Your browser would not copy automatically. The text is in the box below: tap it, Select All, then Copy. It holds ${contents()}, plus ${n} bank connection${n === 1 ? '' : 's'}.`);
      } else {
        setStatus(`Could not copy: ${e instanceof Error ? e.message : String(e)}`);
      }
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
      <Text style={styles.muted}>Trouble with files? Copy everything as text instead, then paste it below on the other side.</Text>
      <Pressable style={[styles.button, styles.secondary]} onPress={doCopy}>
        <Text style={styles.buttonText}>Copy everything as text (with bank connection)</Text>
      </Pressable>
      <TextInput
        value={pasted}
        onChangeText={setPasted}
        placeholder="Paste copied text here"
        multiline
        style={{ borderWidth: 1, borderColor: '#d1d5db', borderRadius: 10, padding: 10, minHeight: 60, maxHeight: 120 }}
      />
      <Pressable style={[styles.button, styles.secondary, !pasted.trim() && { opacity: 0.4 }]} disabled={!pasted.trim()} onPress={() => restoreText(pasted.trim())}>
        <Text style={styles.buttonText}>Restore from pasted text</Text>
      </Pressable>
      {status ? <Text style={styles.muted}>{status}</Text> : null}
      <Text style={[styles.muted, { fontSize: 11 }]}>doughy build {BUILD}</Text>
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
