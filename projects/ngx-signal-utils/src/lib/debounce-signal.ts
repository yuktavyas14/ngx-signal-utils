import { signal, Signal, WritableSignal } from '@angular/core';

export function debounceSignal<T>(
  source: WritableSignal<T>,
  delayMs: number = 300
): Signal<T> {

  // Step 1: Create a debounced signal with same initial value
  const debounced = signal<T>(source());

  let timer: ReturnType<typeof setTimeout>;

  // Step 2: Watch source signal for changes using effect-like polling
  // We override .set() on source to trigger debounce
  const originalSet = source.set.bind(source);
  source.set = (value: T): void => {
    originalSet(value);

    // Step 3: Clear previous timer, start new one
    clearTimeout(timer);
    timer = setTimeout(() => {
      debounced.set(value);
    }, delayMs);
  };

  const originalUpdate = source.update.bind(source);
  source.update = (updateFn: (value: T) => T): void => {
    originalUpdate(updateFn);
    const newValue = source();

    clearTimeout(timer);
    timer = setTimeout(() => {
      debounced.set(newValue);
    }, delayMs);
  };

  return debounced;
}
