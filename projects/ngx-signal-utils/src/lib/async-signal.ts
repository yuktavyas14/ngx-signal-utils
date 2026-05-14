import { signal, Signal } from '@angular/core';
import { Observable, isObservable } from 'rxjs';

// This is what gets returned — 3 signals in one object
export interface AsyncSignalResult<T> {
  data: Signal<T | null>;
  loading: Signal<boolean>;
  error: Signal<string | null>;
  reload: () => void;
}

export function asyncSignal<T>(
  fn: () => Observable<T> | Promise<T>
): AsyncSignalResult<T> {

  // Step 1: Create the 3 signals
  const data    = signal<T | null>(null);
  const loading = signal<boolean>(false);
  const error   = signal<string | null>(null);

  // Step 2: The actual fetch function
  function run() {
    loading.set(true);
    error.set(null);
    data.set(null);

    const result = fn();

    // Handle both Observable and Promise
    if (isObservable(result)) {
      result.subscribe({
        next: (value) => {
          data.set(value);
          loading.set(false);
        },
        error: (err) => {
          error.set(err?.message ?? 'Something went wrong');
          loading.set(false);
        }
      });
    } else {
      result
        .then((value) => {
          data.set(value);
          loading.set(false);
        })
        .catch((err) => {
          error.set(err?.message ?? 'Something went wrong');
          loading.set(false);
        });
    }
  }

  // Step 3: Run immediately on creation
  run();

  return { data, loading, error, reload: run };
}
