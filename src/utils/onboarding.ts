const KEY = 'seer.onboarded.v1';
let memory = false;

function storage(): Storage | null {
  try {
    return typeof localStorage !== 'undefined' ? localStorage : null;
  } catch {
    return null;
  }
}

/** Whether the intro has been finished or skipped (persisted on web; per launch on native). */
export function hasOnboarded(): boolean {
  return storage()?.getItem(KEY) === '1' || memory;
}

export function setOnboarded(done = true): void {
  memory = done;
  const s = storage();
  if (!s) return;
  if (done) s.setItem(KEY, '1');
  else s.removeItem(KEY);
}
