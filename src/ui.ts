import { useSyncExternalStore } from 'react';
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

export const lostMessage = (lost: { name: string; theme: boolean }[]) =>
  lost.map((x) => (x.theme ? `The ${x.name} theme was packed away.` : `The ${x.name} recipe slipped out of the cookbook.`)).join(' ') + ' Taking those fish back took the shells that paid for them. Learn them again with shells.';

// Small banners that slide in at the top, like "you just spent $12 on Dining!"
export type Toast = { id: number; text: string };
let toasts: Toast[] = [];
let nextToast = 1;
const toastListeners = new Set<() => void>();
const emitToasts = () => toastListeners.forEach((l) => l());
export function dismissToast(id: number) {
  toasts = toasts.filter((t) => t.id !== id);
  emitToasts();
}
export function toast(text: string) {
  const id = nextToast++;
  toasts = [...toasts, { id, text }];
  emitToasts();
  setTimeout(() => dismissToast(id), 12000);
}
export function useToasts(): Toast[] {
  return useSyncExternalStore(
    (l) => {
      toastListeners.add(l);
      return () => toastListeners.delete(l);
    },
    () => toasts
  );
}
