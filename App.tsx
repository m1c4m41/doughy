import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState, Platform, Pressable, SafeAreaView, View } from 'react-native';
import Celebrate, { Moment, momentsFrom } from './src/Celebrate';
import Envelopes from './src/Envelopes';
import Gallery from './src/Gallery';
import Goals from './src/Goals';
import Home from './src/Home';
import Notebook from './src/Notebook';
import Onboarding from './src/Onboarding';
import PasscodeScreen from './src/PasscodeScreen';
import Settings from './src/Settings';
import Whale from './src/Whale';
import { getData, processToday, useData } from './src/db';
import { T } from './src/kit';
import { dismissToast, notify, useToasts } from './src/ui';
import { reloadIfNewVersion } from './src/update';
import { autoSync, resumeOAuth, returningFromBank } from './src/plaid';
import { C } from './src/theme';

type Tab = 'home' | 'envelopes' | 'whale' | 'goals' | 'notebook';
const TABS: { id: Tab; icon: string; label: string }[] = [
  { id: 'home', icon: '🥐', label: 'Bakery' },
  { id: 'envelopes', icon: '🫙', label: 'Envelopes' },
  { id: 'whale', icon: '🐻', label: 'Mr. Bear' },
  { id: 'goals', icon: '🌟', label: 'Save up' },
  { id: 'notebook', icon: '📒', label: 'Notebook' },
];

export default function App() {
  const art = Platform.OS === 'web' && /[?&]art\b/.test(window.location.search);
  const [unlocked, setUnlocked] = useState(false);
  const [tab, setTab] = useState<Tab>('home');
  const [settings, setSettings] = useState(false);
  const [queue, setQueue] = useState<Moment[]>([]);
  const data = useData();
  const lastRun = useRef('');
  const toasts = useToasts();

  const runDue = useCallback(() => {
    const key = new Date().toDateString();
    if (!getData().onboarded) return;
    const r = processToday();
    const m = momentsFrom(r, getData().otterName);
    lastRun.current = key;
    if (m.length) setQueue((q) => [...q, ...m]);
  }, []);

  // Paydays and Mr. Bear's visits are applied when you unlock, and when you come back on a new day.
  useEffect(() => {
    if (unlocked && data.onboarded) runDue();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [unlocked, data.onboarded]);

  // A bill or payday set for today is handled right away.
  const dueKey = `${data.bills.map((b) => b.nextDate).join()}|${data.income?.nextDate ?? ''}`;
  useEffect(() => {
    if (unlocked && data.onboarded) runDue();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dueKey, data.txns]);

  // Bank transactions refresh quietly when you open the app or come back to it.
  useEffect(() => {
    if (unlocked && data.onboarded) autoSync();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [unlocked, data.onboarded]);

  useEffect(() => {
    const sub = AppState.addEventListener('change', (s) => {
      if (s === 'active') reloadIfNewVersion();
      if (s === 'active' && unlocked) autoSync();
      if (s === 'active' && unlocked && lastRun.current !== new Date().toDateString()) runDue();
    });
    return () => sub.remove();
  }, [unlocked, runDue]);

  // A bank that logs you in on its own site sends you back here; finish the connection.
  useEffect(() => {
    if (!unlocked || Platform.OS !== 'web' || !returningFromBank()) return;
    setSettings(true);
    resumeOAuth()
      .then((msg) => notify('Bank connection', msg))
      .catch((e) => notify('Bank connection failed', e instanceof Error ? e.message : String(e)));
  }, [unlocked]);

  if (art) return <Gallery />;
  if (!unlocked) return <PasscodeScreen onUnlock={() => setUnlocked(true)} />;
  if (!data.onboarded) return <Onboarding />;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }}>
      <StatusBar style="dark" />
      <View style={{ flex: 1, width: '100%', maxWidth: 560, alignSelf: 'center' }}>
        <View style={{ flex: 1 }}>
          {tab === 'home' && <Home onSettings={() => setSettings(true)} goTab={(t) => setTab(t as Tab)} />}
          {tab === 'envelopes' && <Envelopes />}
          {tab === 'whale' && <Whale />}
          {tab === 'goals' && <Goals />}
          {tab === 'notebook' && <Notebook />}
        </View>
        <View style={{ flexDirection: 'row', backgroundColor: '#fff', borderTopLeftRadius: 24, borderTopRightRadius: 24, paddingVertical: 8, paddingBottom: 14, boxShadow: '0px -4px 16px rgba(110,100,170,0.12)' } as object}>
          {TABS.map((t) => (
            <Pressable key={t.id} onPress={() => setTab(t.id)} style={{ flex: 1, alignItems: 'center', gap: 2 }}>
              <View style={{ paddingHorizontal: 12, paddingVertical: 4, borderRadius: 14, backgroundColor: tab === t.id ? C.lilac : 'transparent' }}>
                <T v="h2" style={{ fontSize: 20 }}>{t.icon}</T>
              </View>
              <T v="tiny" style={{ fontWeight: tab === t.id ? '800' : '400', color: tab === t.id ? C.ink : C.inkSoft }}>{t.label}</T>
            </Pressable>
          ))}
        </View>
      </View>
      {toasts.length > 0 ? (
        <View style={{ position: 'absolute', left: 12, right: 12, top: 12, zIndex: 300, gap: 8, maxWidth: 536, alignSelf: 'center' }} pointerEvents="box-none">
          {toasts.map((t) => (
            <Pressable key={t.id} onPress={() => dismissToast(t.id)} style={{ backgroundColor: '#fff', borderRadius: 18, padding: 14, flexDirection: 'row', gap: 10, alignItems: 'center', borderWidth: 2, borderColor: C.lilacDeep, boxShadow: '0px 6px 18px rgba(80,70,140,0.25)' } as object}>
              <T v="body" style={{ fontSize: 22 }}>🥐</T>
              <T v="small" style={{ flex: 1, color: C.ink }}>{t.text}</T>
            </Pressable>
          ))}
        </View>
      ) : null}
      <Settings visible={settings} onClose={() => setSettings(false)} />
      {queue.length > 0 ? <Celebrate moment={queue[0]} onNext={() => setQueue((q) => q.slice(1))} /> : null}
    </SafeAreaView>
  );
}
