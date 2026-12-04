import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { getData } from './db';
import { connectBank, getConfig, linkedCount, saveConfig, lastSyncInfo, syncAll, testConnection } from './plaid';

export default function BankSync({ onChanged }: { onChanged: () => void }) {
  const [url, setUrl] = useState(getConfig().url);
  const [key, setKey] = useState(getConfig().key);
  const [showKey, setShowKey] = useState(false);
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);
  const [linked, setLinked] = useState(linkedCount());

  const run = async (fn: () => Promise<string>) => {
    if (busy) return;
    setBusy(true);
    setStatus('Working…');
    try {
      saveConfig({ url, key });
      setStatus(await fn());
    } catch (e) {
      setStatus(e instanceof Error ? e.message : String(e));
    } finally {
      setLinked(linkedCount());
      setBusy(false);
      onChanged();
    }
  };

  return (
    <View style={styles.card}>
      <Text style={styles.bold}>Bank sync (Plaid)</Text>
      <Text style={styles.muted}>
        Banks connected on this device: {linked}. Your sync server only passes data through; it stores nothing.
      </Text>
      <TextInput
        style={styles.input}
        placeholder="Sync server address (https://…)"
        autoCapitalize="none"
        autoCorrect={false}
        value={url}
        onChangeText={setUrl}
      />
      <TextInput
        style={styles.input}
        placeholder="Sync key (leave blank if you removed it)"
        secureTextEntry={!showKey}
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="off"
        value={key}
        onChangeText={setKey}
      />
      <Pressable onPress={() => setShowKey(!showKey)}>
        <Text style={styles.link}>
          {showKey ? 'Hide key' : 'Show key'} · {key.trim().length} characters (a key from the openssl command is 48)
        </Text>
      </Pressable>
      <Pressable style={[styles.button, styles.secondary, busy && styles.disabled]} onPress={() => run(testConnection)}>
        <Text style={styles.buttonText}>Test connection</Text>
      </Pressable>
      <Pressable style={[styles.button, busy && styles.disabled]} onPress={() => run(connectBank)}>
        <Text style={styles.buttonText}>Connect a bank</Text>
      </Pressable>
      <Pressable
        style={[styles.button, styles.secondary, (busy || !linked) && styles.disabled]}
        onPress={() => run(syncAll)}
      >
        <Text style={styles.buttonText}>Sync now</Text>
      </Pressable>
      {status ? <Text style={styles.muted}>{status}</Text> : null}
      {(() => {
        const bank = getData().txns.filter((t) => t.plaidId);
        if (!linked || !bank.length) return null;
        const newest = bank.reduce((m, t) => (t.date > m ? t.date : m), '');
        const pending = bank.filter((t) => t.pending).length;
        const deposits = bank.filter((t) => t.amount > 0).sort((a, b) => (a.date < b.date ? 1 : -1))[0];
        return (
          <Text style={styles.muted}>
            From your bank: {bank.length} transactions, newest dated {newest}, {pending} pending.{deposits ? ` Latest deposit: ${deposits.date}.` : ' No deposits yet.'}
          </Text>
        );
      })()}
      {(() => {
        const l = lastSyncInfo();
        return linked && l ? <Text style={styles.muted}>Last sync {new Date(l.at).toLocaleString()}: {l.msg}. It also syncs by itself when you open the app.</Text> : null;
      })()}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: '#fff', borderRadius: 12, padding: 14, gap: 8, marginTop: 16 },
  bold: { fontWeight: '600' },
  muted: { color: '#6b7280' },
  link: { color: '#2f6fed', fontSize: 13 },
  input: { borderWidth: 1, borderColor: '#d1d5db', borderRadius: 8, padding: 8 },
  button: { backgroundColor: '#2f6fed', borderRadius: 10, padding: 14, alignItems: 'center' },
  secondary: { backgroundColor: '#475569' },
  disabled: { opacity: 0.5 },
  buttonText: { color: '#fff', fontWeight: '600' },
});
