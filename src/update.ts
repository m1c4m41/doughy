// Notices when a newer version of the app has been published and reloads into it.
let checking = false;

const loadedBundle = (): string | null => {
  const el = Array.from(document.scripts).find((s) => /\/index-[0-9a-f]+\.js/.test(s.src));
  return el ? (el.src.match(/index-[0-9a-f]+\.js/) as RegExpMatchArray)[0] : null;
};

/** Returns true when it started a reload. Quiet and safe to call often; any failure just means "no update". */
export async function reloadIfNewVersion(): Promise<boolean> {
  if (typeof document === 'undefined' || checking) return false;
  const mine = loadedBundle();
  if (!mine) return false;
  checking = true;
  try {
    const res = await fetch(`${window.location.pathname}?v=${Date.now()}`, { cache: 'no-store' });
    const html = await res.text();
    const latest = html.match(/index-[0-9a-f]+\.js/);
    if (latest && latest[0] !== mine) {
      window.location.reload();
      return true;
    }
  } catch {
    // offline: keep what we have
  } finally {
    checking = false;
  }
  return false;
}
