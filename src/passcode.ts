// Web/PWA passcode lock. Only a salted PBKDF2 hash of the passcode is stored,
// never the passcode itself. This keeps casual snoops out of the app; it does not
// encrypt the data, so your phone's own lock screen is still the real protection.

const SALT_KEY = 'budget.pass.salt';
const HASH_KEY = 'budget.pass.hash';

const toHex = (buf: ArrayBuffer) =>
  Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');

async function derive(pin: string, saltHex: string): Promise<string> {
  const enc = new TextEncoder();
  const salt = new Uint8Array(saltHex.match(/../g)!.map((h) => parseInt(h, 16)));
  const key = await crypto.subtle.importKey('raw', enc.encode(pin), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt, iterations: 200_000, hash: 'SHA-256' },
    key,
    256
  );
  return toHex(bits);
}

export function hasPasscode(): boolean {
  return !!localStorage.getItem(HASH_KEY);
}

export async function setPasscode(pin: string) {
  const salt = toHex(crypto.getRandomValues(new Uint8Array(16)).buffer);
  localStorage.setItem(SALT_KEY, salt);
  localStorage.setItem(HASH_KEY, await derive(pin, salt));
}

export async function checkPasscode(pin: string): Promise<boolean> {
  const salt = localStorage.getItem(SALT_KEY);
  const hash = localStorage.getItem(HASH_KEY);
  if (!salt || !hash) return false;
  return (await derive(pin, salt)) === hash;
}
