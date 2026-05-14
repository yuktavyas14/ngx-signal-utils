import { signal, WritableSignal } from '@angular/core';

export function persistSignal<T>(key: string, defaultValue: T): WritableSignal<T> {

  // Step 1: Try to load existing value from localStorage
  let initialValue = defaultValue;
  try {
    const stored = localStorage.getItem(key);
    if (stored !== null) {
      initialValue = JSON.parse(stored) as T;
    }
  } catch {
    initialValue = defaultValue;
  }

  // Step 2: Create a normal Angular signal
  const _signal = signal<T>(initialValue);

  // Step 3: Override .set() to also save to localStorage
  const originalSet = _signal.set.bind(_signal);
  _signal.set = (value: T): void => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch { /* ignore if localStorage unavailable */ }
    originalSet(value);
  };

  // Step 4: Override .update() same way
  const originalUpdate = _signal.update.bind(_signal);
  _signal.update = (updateFn: (value: T) => T): void => {
    const newValue = updateFn(_signal());
    try {
      localStorage.setItem(key, JSON.stringify(newValue));
    } catch { /* ignore */ }
    originalSet(newValue);
  };

  return _signal;
}
