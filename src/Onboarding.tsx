import { useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { Otter } from './art';
import { completeOnboarding } from './db';
import { Btn, Card, DateField, ErrorText, Field, Segmented, T, parseMoney } from './kit';
import { todayStr } from './logic';
import { C } from './theme';
import { STARTER_ENVELOPES } from './types';
import type { IncomeFrequency } from './types';

const FREQ: { value: IncomeFrequency; label: string }[] = [
  { value: 'weekly', label: 'Weekly' },
  { value: 'biweekly', label: 'Every 2 weeks' },
  { value: 'monthly', label: 'Monthly' },
];

export default function Onboarding() {
  const [step, setStep] = useState(0);
  const [name, setName] = useState('Otto');
  const [start, setStart] = useState('');
  const [pay, setPay] = useState('');
  const [freq, setFreq] = useState<IncomeFrequency>('biweekly');
  const [date, setDate] = useState(todayStr());
  const [picked, setPicked] = useState<string[]>(['Groceries', 'Dining', 'Fun Money']);
  const [err, setErr] = useState('');

  const finish = () => {
    const amount = parseMoney(pay);
    const r = completeOnboarding({
      otterName: name,
      startingShells: Number.isFinite(parseMoney(start)) ? Math.max(0, parseMoney(start)) : 0,
      income: Number.isFinite(amount) && amount > 0 ? { name: 'Work', amount, frequency: freq, nextDate: date } : null,
      envelopeNames: picked,
    });
    if (!r.ok) setErr(r.error);
  };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: C.bg }} contentContainerStyle={{ padding: 22, gap: 14, alignItems: 'center', paddingTop: 50 }}>
      <View style={{ width: '100%', maxWidth: 420, gap: 14 }}>
        <View style={{ alignItems: 'center' }}>
          <Otter size={240} bag />
        </View>
        {step === 0 ? (
          <>
            <T v="title" style={{ textAlign: 'center' }}>Welcome to doughy!</T>
            <T v="body" style={{ textAlign: 'center', color: C.inkSoft }}>
              Meet your otter baker! Your otter is paid in fish, one fish for every dollar, and earns shells as a bonus. Shells buy new recipes and cute cafe themes, and the more you save, the more animal friends stop by for pastries.
            </T>
            <Field label="Name your otter" value={name} onChangeText={setName} maxLength={20} />
            <Btn label="Next" onPress={() => setStep(1)} />
          </>
        ) : null}
        {step === 1 ? (
          <>
            <T v="title" style={{ textAlign: 'center' }}>Fish to start with</T>
            <T v="body" style={{ textAlign: 'center', color: C.inkSoft }}>How much money do you have to give out right now? You can leave it blank and add paychecks next.</T>
            <Field label="Starting fish ($)" value={start} onChangeText={setStart} keyboardType="decimal-pad" placeholder="0" />
            <Field label="Paycheck amount ($)" value={pay} onChangeText={setPay} keyboardType="decimal-pad" placeholder="1500" />
            {pay ? (
              <>
                <Segmented options={FREQ} value={freq} onChange={setFreq} />
                <DateField label="Next payday" value={date} onChange={setDate} min={todayStr()} />
                <T v="tiny">{name || 'Your otter'} comes home from work around each payday. This is just an estimate; real deposits from your bank are what fill the pouch.</T>
              </>
            ) : null}
            <ErrorText>{err}</ErrorText>
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <Btn label="Back" tone="soft" onPress={() => setStep(0)} style={{ flex: 1 }} />
              <Btn label="Next" onPress={() => { const a = parseMoney(pay); if (pay && !(a > 0)) return setErr('Enter your paycheck amount.'); setErr(''); setStep(2); }} style={{ flex: 1 }} />
            </View>
          </>
        ) : null}
        {step === 2 ? (
          <>
            <T v="title" style={{ textAlign: 'center' }}>Pick your envelopes</T>
            <T v="body" style={{ textAlign: 'center', color: C.inkSoft }}>Jars for your spending. You can add, rename and delete these any time.</T>
            <View style={{ gap: 8 }}>
              {STARTER_ENVELOPES.map((e) => {
                const on = picked.includes(e.name);
                return (
                  <Pressable key={e.name} onPress={() => setPicked(on ? picked.filter((p) => p !== e.name) : [...picked, e.name])}>
                    <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, backgroundColor: on ? e.color : '#fff' }}>
                      <T v="body" style={{ fontSize: 22 }}>{e.emoji}</T>
                      <T v="h2" style={{ flex: 1 }}>{e.name}</T>
                      <T v="h2">{on ? '✓' : ''}</T>
                    </Card>
                  </Pressable>
                );
              })}
            </View>
            <ErrorText>{err}</ErrorText>
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <Btn label="Back" tone="soft" onPress={() => setStep(1)} style={{ flex: 1 }} />
              <Btn label="Start!" onPress={finish} style={{ flex: 1 }} />
            </View>
          </>
        ) : null}
      </View>
    </ScrollView>
  );
}
