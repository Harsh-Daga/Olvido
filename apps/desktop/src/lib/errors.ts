/** User-facing message from Tauri invoke or unknown thrown values. */
export function formatUnknownError(err: unknown): string {
  if (err instanceof Error) {
    return err.message;
  }
  return String(err);
}
