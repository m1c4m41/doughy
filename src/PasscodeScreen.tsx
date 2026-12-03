import { useState } from 'react';
import { Pressable, SafeAreaView, StyleSheet, Text, TextInput } from 'react-native';
import { Otter } from './art';
import { C, FONT } from './theme';
import { checkPasscode, hasPasscode, setPasscode } from './passcode';

export default function PasscodeScreen({ onUnlock }: { onUnlock: () => void }) {
  const creating = !hasPasscode();
  const [first, setFirst] = useState('');
  const [value, setValue] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    if (busy) return;
    setError('');
    if (!/^\d{6}$/.test(value)) {
      setError('Enter 6 digits.');
      return;
    }
    setBusy(true);
    try {
      if (creating) {
        if (!first) {
          setFirst(value);
          setValue('');
        } else if (first === value) {
          await setPasscode(value);
          onUnlock();
        } else {
          setFirst('');
          setValue('');
          setError("Those didn't match. Start again.");
        }
      } else if (await checkPasscode(value)) {
        onUnlock();
      } else {
        setValue('');
        setError('Wrong passcode.');
      }
    } finally {
      setBusy(false);
    }
  };

  const heading = !creating ? 'Enter passcode' : first ? 'Confirm passcode' : 'Choose a 6-digit passcode';

  return (
    <SafeAreaView style={styles.screen}>
      <Otter size={110} />
      <Text style={styles.title}>Doughy</Text>
      <Text style={styles.muted}>{heading}</Text>
      <TextInput
        style={styles.input}
        value={value}
        onChangeText={(t) => setValue(t.replace(/\D/g, '').slice(0, 6))}
        onSubmitEditing={submit}
        secureTextEntry
        keyboardType="number-pad"
        inputMode="numeric"
        autoFocus
        maxLength={6}
        textContentType="oneTimeCode"
      />
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <Pressable style={styles.button} onPress={submit}>
        <Text style={styles.buttonText}>{creating && !first ? 'Next' : 'Unlock'}</Text>
      </Pressable>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: C.bg, alignItems: 'center', justifyContent: 'center', gap: 12 },
  title: { fontSize: 26, fontWeight: '800', color: C.ink, fontFamily: FONT },
  muted: { color: C.inkSoft, fontFamily: FONT },
  error: { color: '#c0262d' },
  input: {
    borderWidth: 1,
    borderColor: C.line,
    borderRadius: 16,
    padding: 12,
    width: 200,
    textAlign: 'center',
    fontSize: 22,
    letterSpacing: 8,
    backgroundColor: '#fff',
  },
  button: { backgroundColor: C.lilacDeep, borderRadius: 99, paddingVertical: 14, paddingHorizontal: 32 },
  buttonText: { color: '#fff', fontWeight: '600' },
});
