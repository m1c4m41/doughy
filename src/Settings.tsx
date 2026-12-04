import { useState } from 'react';
import { View } from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import Backup from './Backup';
import BankSync from './BankSync';
import { csvToTransactions } from './csv';
import { addTransactions, saveIncome, setOtterName, useData, wipeAll } from './db';
import { Btn, DateField, ErrorText, Field, Segmented, Sheet, T, parseMoney } from './kit';
import { todayStr } from './logic';
import { clearPlaid } from './plaid';
import type { IncomeFrequency } from './types';
import { confirmDestructive, notify } from './ui';

const FREQ: { value: IncomeFrequency; label: string }[] = [
  { value: 'weekly', label: 'Weekly' },
  { value: 'biweekly', label: '2 weeks' },
  { value: 'monthly', label: 'Monthly' },
];

export default function Settings({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const data = useData();
  const inc = data.income;
  const [name, setName] = useState(data.otterName);
  const [amount, setAmount] = useState(inc ? String(inc.amount) : '');
  const [freq, setFreq] = useState<IncomeFrequency>(inc?.frequency ?? 'biweekly');
  const [date, setDate] = useState(inc?.nextDate ?? todayStr());
  const [err, setErr] = useState('');
  const [saved, setSaved] = useState('');

  const saveAll = () => {
    setOtterName(name);
    if (amount.trim() === '') {
      saveIncome(null);
      setErr('');
      return setSaved('Saved (no paycheck set).');
    }
    const r = saveIncome({ name: 'Work', amount: parseMoney(amount), frequency: freq, nextDate: date });
    if (!r.ok) return setErr(r.error);
    setErr('');
    setSaved('Saved!');
  };

  const importCsv = async () => {
    try {
      const pick = await DocumentPicker.getDocumentAsync({ type: ['text/csv', 'text/plain', '*/*'], copyToCacheDirectory: true });
      if (pick.canceled) return;
      const text = await (pick.assets[0].file as Blob).text();
      const rows = csvToTransactions(text);
      const added = await addTransactions(rows);
      notify('Import done', `${added} new of ${rows.length} rows (duplicates skipped).`);
    } catch (e) {
      notify('Import failed', e instanceof Error ? e.message : String(e));
    }
  };

  return (
    <Sheet visible={visible} onClose={onClose} title="Settings">
      <T v="h2">Your otter</T>
      <Field label="Name" value={name} onChangeText={setName} maxLength={20} />
      <T v="h2">Paycheck (estimate)</T>
      <T v="tiny">Only a guess for planning. Shells come from real deposits from your bank, or cash you add on the home screen.</T>
      <Field label="Amount per payday ($), blank for none" value={amount} onChangeText={setAmount} keyboardType="decimal-pad" />
      <Segmented options={FREQ} value={freq} onChange={setFreq} />
      <DateField label="Next payday" value={date} onChange={setDate} />
      <ErrorText>{err}</ErrorText>
      {saved && !err ? <T v="small" style={{ color: '#4FAE82', fontWeight: '700' }}>{saved}</T> : null}
      <Btn label="Save" onPress={saveAll} />

      <T v="h2" style={{ marginTop: 8 }}>Bank</T>
      <BankSync onChanged={() => {}} />
      <Btn label="Import a bank CSV" tone="soft" onPress={importCsv} />

      <T v="h2" style={{ marginTop: 8 }}>Backup and transfer</T>
      <Backup onChanged={() => {}} />

      <View style={{ marginTop: 10 }}>
        <Btn
          tone="danger"
          label="Delete all data"
          onPress={() =>
            confirmDestructive('Delete all data?', 'This removes everything from this device: shells, envelopes, bills, goals, decorations, transactions, and bank links.', 'Delete', async () => {
              await wipeAll();
              clearPlaid();
              onClose();
            })
          }
        />
      </View>
    </Sheet>
  );
}
