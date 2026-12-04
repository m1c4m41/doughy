import { Alert, Platform } from 'react-native';

// react-native-web's Alert does nothing, so use the browser's dialogs on web.
export function notify(title: string, message: string) {
  if (Platform.OS === 'web') window.alert(`${title}\n\n${message}`);
  else Alert.alert(title, message);
}

export function confirmDestructive(
  title: string,
  message: string,
  actionLabel: string,
  onConfirm: () => void
) {
  if (Platform.OS === 'web') {
    if (window.confirm(`${title}\n\n${message}`)) onConfirm();
  } else {
    Alert.alert(title, message, [
      { text: 'Cancel', style: 'cancel' },
      { text: actionLabel, style: 'destructive', onPress: onConfirm },
    ]);
  }
}

export const lostMessage = (lost: { name: string; friend: boolean }[]) =>
  lost.map((x) => (x.friend ? `Your ${x.name} swam home.` : `Your ${x.name} broke.`)).join(' ') + ' Taking those shells back took the pearls that paid for them. Buy them again or invite them back with pearls.';
