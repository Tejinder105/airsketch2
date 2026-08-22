/**
 * Read plain text from the system clipboard.
 * Returns '' when the Clipboard API is unavailable or permission is denied
 * (e.g. insecure context, user denial) so callers can fall back silently.
 */
export async function getClipboardText(): Promise<string> {
  try {
    if (navigator.clipboard?.readText) {
      return await navigator.clipboard.readText();
    }
  } catch {
    // ponytail: silently fall back to empty — paste-into-canvas is best-effort,
    // not a security-relevant path. The in-app node clipboard still works.
  }
  return '';
}
