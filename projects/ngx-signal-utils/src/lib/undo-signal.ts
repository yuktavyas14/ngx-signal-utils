import { signal, Signal, WritableSignal } from '@angular/core';

export interface UndoSignalResult<T> {
  value:   WritableSignal<T>;
  undo:    () => void;
  redo:    () => void;
  canUndo: Signal<boolean>;
  canRedo: Signal<boolean>;
  history: Signal<T[]>;
}

export function undoSignal<T>(initialValue: T): UndoSignalResult<T> {

  // Step 1: History stacks
  const past   = signal<T[]>([]);
  const future = signal<T[]>([]);
  const value  = signal<T>(initialValue);

  // Computed helpers
  const canUndo = signal<boolean>(false);
  const canRedo = signal<boolean>(false);
  const history = signal<T[]>([initialValue]);

  // Step 2: Override .set() to track history
  const originalSet = value.set.bind(value);
  value.set = (newValue: T): void => {
    // Push current value to past
    past.update(p => [...p, value()]);
    // Clear future on new change
    future.set([]);
    // Set new value
    originalSet(newValue);
    // Update helpers
    canUndo.set(true);
    canRedo.set(false);
    history.update(() => [...past(), newValue]);
  };

  const originalUpdate = value.update.bind(value);
  value.update = (updateFn: (value: T) => T): void => {
    value.set(updateFn(value()));
  };

  // Step 3: Undo — go back one step
  function undo(): void {
    const prev = past();
    if (prev.length === 0) return;

    const lastValue    = prev[prev.length - 1];
    const updatedPast  = prev.slice(0, -1);

    future.update(f => [value(), ...f]);
    past.set(updatedPast);
    originalSet(lastValue);

    canUndo.set(updatedPast.length > 0);
    canRedo.set(true);
    history.set([...updatedPast, lastValue]);
  }

  // Step 4: Redo — go forward one step
  function redo(): void {
    const next = future();
    if (next.length === 0) return;

    const nextValue     = next[0];
    const updatedFuture = next.slice(1);

    past.update(p => [...p, value()]);
    future.set(updatedFuture);
    originalSet(nextValue);

    canUndo.set(true);
    canRedo.set(updatedFuture.length > 0);
    history.update(h => [...h, nextValue]);
  }

  return { value, undo, redo, canUndo, canRedo, history };
}
