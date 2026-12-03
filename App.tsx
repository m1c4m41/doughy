import { StatusBar } from 'expo-status-bar';
import * as LocalAuthentication from 'expo-local-authentication';
import * as DocumentPicker from 'expo-document-picker';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  AppState,
  FlatList,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import {
  CATEGORIES,
  Txn,
  addTransactions,
  getBudgets,
  listTransactions,
  setBudget,
  setCategory,
  wipeAll,
} from './src/db';
import { csvToTransactions } from './src/csv';
import { confirmDestructive, notify } from './src/ui';
import PasscodeScreen from './src/PasscodeScreen';
import BankSync from './src/BankSync';
import Backup from './src/Backup';
import { clearPlaid, resumeOAuth, returningFromBank } from './src/plaid';

type Tab = 'summary' | 'transactions' | 'import';

const money = (n: number) =>
  `${n < 0 ? '-' : ''}$${Math.abs(n).toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

const thisMonth = () => new Date().toISOString().slice(0, 7);

function shiftMonth(m: string, delta: number) {
  const [y, mo] = m.split('-').map(Number);
  const d = new Date(y, mo - 1 + delta, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

export default function App() {
  const [unlocked, setUnlocked] = useState(false);
  const [tab, setTab] = useState<Tab>('summary');
  const [month, setMonth] = useState(thisMonth());
  const [txns, setTxns] = useState<Txn[]>([]);
  const [budgets, setBudgets] = useState<Record<string, number>>({});

  const authing = useRef(false);
  const lastAuthEnd = useRef(0);
  const isUnlocked = useRef(false);

  const unlock = useCallback(async () => {
    // The system PIN/Face ID sheet makes the app go inactive then active again.
    // Without this guard, that "active" event would start a new prompt: an endless loop.
    // On web the passcode screen drives unlocking instead.
    if (Platform.OS === 'web') return;
    if (authing.current || isUnlocked.current) return;
    authing.current = true;
    try {
      const hasHardware = await LocalAuthentication.hasHardwareAsync();
      const enrolled = await LocalAuthentication.isEnrolledAsync();
      let ok = true;
      if (hasHardware && enrolled) {
        const res = await LocalAuthentication.authenticateAsync({
          promptMessage: 'Unlock Budget',
        });
        ok = res.success;
      }
      // else: no Face ID / passcode on this device, nothing to check against.
      isUnlocked.current = ok;
      setUnlocked(ok);
    } finally {
      lastAuthEnd.current = Date.now();
      authing.current = false;
    }
  }, []);

  useEffect(() => {
    unlock();
    // Re-lock when the app goes to the background (not while the unlock sheet is open).
    const sub = AppState.addEventListener('change', (s) => {
      if (authing.current || Date.now() - lastAuthEnd.current < 2000) return;
      if (s === 'background') {
        isUnlocked.current = false;
        setUnlocked(false);
      }
      if (s === 'active') unlock();
    });
    return () => sub.remove();
  }, [unlock]);

  const refresh = useCallback(async () => {
    setTxns(await listTransactions(month));
    setBudgets(await getBudgets());
  }, [month]);

  useEffect(() => {
    if (unlocked) refresh();
  }, [unlocked, refresh]);

  // A bank that logs you in on its own site sends you back here; finish the connection.
  useEffect(() => {
    if (!unlocked || Platform.OS !== 'web' || !returningFromBank()) return;
    setTab('import');
    resumeOAuth()
      .then((msg) => notify('Bank connection', msg))
      .catch((e) => notify('Bank connection failed', e instanceof Error ? e.message : String(e)))
      .finally(refresh);
  }, [unlocked, refresh]);

  if (!unlocked && Platform.OS === 'web') {
    return (
      <PasscodeScreen
        onUnlock={() => {
          isUnlocked.current = true;
          setUnlocked(true);
        }}
      />
    );
  }

  if (!unlocked) {
    return (
      <SafeAreaView style={[styles.screen, styles.center]}>
        <Text style={styles.title}>Budget</Text>
        <Text style={styles.muted}>Locked</Text>
        <Pressable style={styles.button} onPress={unlock}>
          <Text style={styles.buttonText}>Unlock</Text>
        </Pressable>
        <StatusBar style="dark" />
      </SafeAreaView>
    );
  }

  const spentBy: Record<string, number> = {};
  let income = 0;
  let spent = 0;
  for (const t of txns) {
    if (t.amount > 0) income += t.amount;
    else {
      spent += -t.amount;
      spentBy[t.category] = (spentBy[t.category] ?? 0) + -t.amount;
    }
  }

  const importCsv = async () => {
    try {
      const pick = await DocumentPicker.getDocumentAsync({
        type: ['text/csv', 'text/comma-separated-values', 'text/plain', '*/*'],
        copyToCacheDirectory: true,
      });
      if (pick.canceled) return;
      const asset = pick.assets[0];
      let text: string;
      if (Platform.OS === 'web') {
        text = await (asset.file as Blob).text();
      } else {
        // Loaded lazily so the web build never touches the native file module.
        const { File } = require('expo-file-system') as typeof import('expo-file-system');
        text = await new File(asset.uri).text();
      }
      const rows = csvToTransactions(text);
      const added = await addTransactions(rows);
      await refresh();
      notify('Import done', `${added} new of ${rows.length} rows (duplicates skipped).`);
    } catch (e) {
      notify('Import failed', e instanceof Error ? e.message : String(e));
    }
  };

  const confirmWipe = () =>
    confirmDestructive(
      'Delete all data?',
      'This removes every transaction and budget from this phone.',
      'Delete',
      async () => {
        await wipeAll();
        if (Platform.OS === 'web') clearPlaid();
        await refresh();
      }
    );

  const cycleCategory = (t: Txn) => {
    const next = CATEGORIES[(CATEGORIES.indexOf(t.category as never) + 1) % CATEGORIES.length];
    setCategory(t.id, next).then(refresh);
  };

  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.monthRow}>
        <Pressable onPress={() => setMonth(shiftMonth(month, -1))}>
          <Text style={styles.arrow}>‹</Text>
        </Pressable>
        <Text style={styles.title}>{month}</Text>
        <Pressable onPress={() => setMonth(shiftMonth(month, 1))}>
          <Text style={styles.arrow}>›</Text>
        </Pressable>
      </View>

      {tab === 'summary' && (
        <FlatList
          contentContainerStyle={styles.pad}
          data={CATEGORIES.filter((c) => c !== 'Income')}
          keyExtractor={(c) => c}
          ListHeaderComponent={
            <View style={styles.card}>
              <Text style={styles.muted}>Income {money(income)}</Text>
              <Text style={styles.big}>Spent {money(spent)}</Text>
              <Text style={styles.muted}>Net {money(income - spent)}</Text>
            </View>
          }
          renderItem={({ item: cat }) => (
            <BudgetRow
              category={cat}
              spent={spentBy[cat] ?? 0}
              limit={budgets[cat]}
              onLimit={async (n) => {
                await setBudget(cat, n);
                await refresh();
              }}
            />
          )}
        />
      )}

      {tab === 'transactions' && (
        <FlatList
          contentContainerStyle={styles.pad}
          data={txns}
          keyExtractor={(t) => String(t.id)}
          ListEmptyComponent={<Text style={styles.muted}>No transactions this month. Import a CSV.</Text>}
          renderItem={({ item }) => (
            <Pressable style={styles.txnRow} onPress={() => cycleCategory(item)}>
              <View style={{ flex: 1 }}>
                <Text numberOfLines={1}>{item.description}</Text>
                <Text style={styles.muted}>
                  {item.date} · {item.category} (tap to change)
                </Text>
              </View>
              <Text style={{ color: item.amount < 0 ? '#111' : '#0a7d36' }}>{money(item.amount)}</Text>
            </Pressable>
          )}
        />
      )}

      {tab === 'import' && (
        <ScrollView contentContainerStyle={styles.pad}>
          <Text style={styles.muted}>
            Export transactions as CSV from your bank's website, save it to the Files app, then pick it here.
            Everything stays on this phone. Nothing is uploaded.
          </Text>
          <Pressable style={styles.button} onPress={importCsv}>
            <Text style={styles.buttonText}>Import CSV</Text>
          </Pressable>
          <Pressable style={[styles.button, styles.danger]} onPress={confirmWipe}>
            <Text style={styles.buttonText}>Delete all data</Text>
          </Pressable>
          {Platform.OS === 'web' && <Backup onChanged={refresh} />}
          {Platform.OS === 'web' && <BankSync onChanged={refresh} />}
        </ScrollView>
      )}

      <View style={styles.tabBar}>
        {(['summary', 'transactions', 'import'] as Tab[]).map((t) => (
          <Pressable key={t} style={styles.tab} onPress={() => setTab(t)}>
            <Text style={[styles.tabText, tab === t && styles.tabActive]}>{t}</Text>
          </Pressable>
        ))}
      </View>
      <StatusBar style="dark" />
    </SafeAreaView>
  );
}

function BudgetRow(props: {
  category: string;
  spent: number;
  limit?: number;
  onLimit: (n: number) => void;
}) {
  const { category, spent, limit, onLimit } = props;
  const [text, setText] = useState(limit ? String(limit) : '');
  useEffect(() => setText(limit ? String(limit) : ''), [limit]);
  const pct = limit ? Math.min(spent / limit, 1) : 0;
  const over = limit ? spent > limit : false;
  return (
    <View style={styles.card}>
      <View style={styles.rowBetween}>
        <Text style={styles.bold}>{category}</Text>
        <Text style={{ color: over ? '#c0262d' : '#111' }}>
          {money(spent)}
          {limit ? ` / ${money(limit)}` : ''}
        </Text>
      </View>
      <View style={styles.barBg}>
        <View style={[styles.barFill, { width: `${pct * 100}%`, backgroundColor: over ? '#c0262d' : '#2f6fed' }]} />
      </View>
      <TextInput
        style={styles.input}
        placeholder="Monthly budget"
        keyboardType="decimal-pad"
        value={text}
        onChangeText={setText}
        // Phones fire onEndEditing; browsers fire onBlur. Saving is idempotent, so wire all three.
        onEndEditing={() => onLimit(parseFloat(text) || 0)}
        onBlur={() => onLimit(parseFloat(text) || 0)}
        onSubmitEditing={() => onLimit(parseFloat(text) || 0)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#f6f7f9' },
  center: { alignItems: 'center', justifyContent: 'center', gap: 12 },
  pad: { padding: 16, gap: 12 },
  title: { fontSize: 22, fontWeight: '700' },
  big: { fontSize: 28, fontWeight: '700', marginVertical: 4 },
  bold: { fontWeight: '600' },
  muted: { color: '#6b7280' },
  card: { backgroundColor: '#fff', borderRadius: 12, padding: 14, gap: 8, marginBottom: 12 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between' },
  monthRow: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 24, paddingTop: 12 },
  arrow: { fontSize: 32, paddingHorizontal: 12 },
  barBg: { height: 8, borderRadius: 4, backgroundColor: '#e5e7eb', overflow: 'hidden' },
  barFill: { height: 8 },
  input: { borderWidth: 1, borderColor: '#d1d5db', borderRadius: 8, padding: 8 },
  txnRow: {
    flexDirection: 'row',
    gap: 12,
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
  },
  button: { backgroundColor: '#2f6fed', borderRadius: 10, padding: 14, alignItems: 'center', marginTop: 12 },
  danger: { backgroundColor: '#c0262d' },
  buttonText: { color: '#fff', fontWeight: '600' },
  tabBar: { flexDirection: 'row', borderTopWidth: 1, borderColor: '#e5e7eb', backgroundColor: '#fff' },
  tab: { flex: 1, padding: 16, alignItems: 'center' },
  tabText: { color: '#6b7280', textTransform: 'capitalize' },
  tabActive: { color: '#2f6fed', fontWeight: '700' },
});
