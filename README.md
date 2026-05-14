# ngx-signal-utils

> Powerful Angular 18 Signal utilities for everyday use.  
> Stop writing boilerplate — start using signals properly.

[![npm version](https://img.shields.io/npm/v/ngx-signal-utils)](https://www.npmjs.com/package/ngx-signal-utils)
[![npm downloads](https://img.shields.io/npm/dm/ngx-signal-utils)](https://www.npmjs.com/package/ngx-signal-utils)
[![license](https://img.shields.io/npm/l/ngx-signal-utils)](https://github.com/yuktavyas14/ngx-signal-utils/blob/main/LICENSE)

## Install

```bash
npm install ngx-signal-utils
```

## Why this library?

Every Angular developer writes the same boilerplate in every project:
- 20 lines for every API call (loading, error, data signals)
- localStorage boilerplate repeated everywhere
- RxJS debounceTime just for a search input
- No built-in undo/redo for signals

**ngx-signal-utils solves all of this in one line each.**

---

## Utilities

### `persistSignal` — Signal that survives page refresh

```typescript
import { persistSignal } from 'ngx-signal-utils';

// Automatically saves to localStorage on every change
theme    = persistSignal('theme', 'light');
cart     = persistSignal('cart', []);
language = persistSignal('lang', 'en');

// Toggle and it auto-persists
this.theme.update(t => t === 'light' ? 'dark' : 'light');
```

---

### `asyncSignal` — API calls with auto loading/error/data

```typescript
import { asyncSignal } from 'ngx-signal-utils';

products = asyncSignal(() => this.http.get('/api/products'));
```

```html
@if (products.loading()) { <app-spinner /> }
@if (products.error())   { <p>{{ products.error() }}</p> }
@if (products.data())    {
  @for (p of products.data(); track p.id) {
    <app-product [item]="p" />
  }
}

<button (click)="products.reload()">Refresh</button>
```

---

### `debounceSignal` — Debounce any signal value

```typescript
import { debounceSignal } from 'ngx-signal-utils';

search    = signal('');
debounced = debounceSignal(this.search, 300);

// Only fires API 300ms after user stops typing
results = asyncSignal(() => this.searchApi(this.debounced()));
```

---

### `undoSignal` — Signal with full undo/redo history

```typescript
import { undoSignal } from 'ngx-signal-utils';

editor = undoSignal('');

// editor.value()   → current value
// editor.undo()    → go one step back
// editor.redo()    → go one step forward
// editor.canUndo() → boolean
// editor.canRedo() → boolean
// editor.history() → full history array
```

```html
<input [value]="editor.value()" 
       (input)="editor.value.set($event.target.value)" />

<button (click)="editor.undo()" [disabled]="!editor.canUndo()">↩ Undo</button>
<button (click)="editor.redo()" [disabled]="!editor.canRedo()">↪ Redo</button>
```

---

## Requirements

- Angular 18+
- TypeScript 5.5+
- RxJS 7+

## License

MIT © [yukta14](https://github.com/yuktavyas14)