import { Component } from '@angular/core';
import {
  persistSignal,
  asyncSignal,
  debounceSignal,
  undoSignal
} from 'ngx-signal-utils';

function fakeApi(): Promise<string[]> {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      Math.random() > 0.3
        ? resolve(['Angular', 'React', 'Vue', 'Svelte'])
        : reject(new Error('Network error!'));
    }, 1500);
  });
}

function searchApi(query: string): Promise<string[]> {
  const all = ['Angular Signals', 'Angular Forms', 'Angular Router',
    'React Hooks', 'Vue Composition', 'Svelte Stores'];
  return new Promise(resolve => {
    setTimeout(() => {
      resolve(all.filter(i =>
        i.toLowerCase().includes(query.toLowerCase())
      ));
    }, 500);
  });
}

@Component({
  selector: 'app-root',
  standalone: true,
  template: `
    <h2>persistSignal</h2>
    <p>Theme: <strong>{{ theme() }}</strong></p>
    <button (click)="toggleTheme()">Toggle Theme</button>

    <hr/>

    <h2>asyncSignal</h2>
    @if (frameworks.loading()) { <p>⏳ Loading...</p> }
    @if (frameworks.error()) {
      <p style="color:red">❌ {{ frameworks.error() }}</p>
      <button (click)="frameworks.reload()">Retry</button>
    }
    @if (frameworks.data()) {
      <ul>
        @for (item of frameworks.data()!; track item) {
          <li>{{ item }}</li>
        }
      </ul>
    }
    <button (click)="frameworks.reload()">🔄 Reload</button>

    <hr/>

    <h2>debounceSignal</h2>
    <input
      placeholder="Search frameworks..."
      (input)="onSearch($event)"
      style="padding:8px;width:250px;font-size:14px"
    />
    <p style="color:gray;font-size:12px">
      Raw: <strong>{{ rawInput() }}</strong> |
      Debounced: <strong>{{ debouncedInput() }}</strong>
    </p>
    @if (searchResults.loading()) { <p>🔍 Searching...</p> }
    @if (searchResults.data()) {
      <ul>
        @for (item of searchResults.data()!; track item) {
          <li>{{ item }}</li>
        }
        @if (searchResults.data()!.length === 0) {
          <li style="color:gray">No results</li>
        }
      </ul>
    }

    <hr/>

    <h2>undoSignal</h2>
    <input
      [value]="editor.value()"
      (input)="editor.value.set(getVal($event))"
      placeholder="Type something..."
      style="padding:8px;width:250px;font-size:14px"
    />
    <div style="margin-top:8px;display:flex;gap:8px">
      <button
        (click)="editor.undo()"
        [disabled]="!editor.canUndo()"
      >↩ Undo</button>
      <button
        (click)="editor.redo()"
        [disabled]="!editor.canRedo()"
      >↪ Redo</button>
    </div>
    <p style="font-size:13px;color:gray;margin-top:8px">
      Current: <strong>{{ editor.value() }}</strong>
    </p>
    <p style="font-size:12px;color:gray">
      History: {{ editor.history().join(' → ') }}
    </p>
  `
})
export class AppComponent {
  theme          = persistSignal('app-theme', 'light');
  frameworks     = asyncSignal(() => fakeApi());
  rawInput       = persistSignal('search', '');
  debouncedInput = debounceSignal(this.rawInput, 300);
  searchResults  = asyncSignal(() => searchApi(this.debouncedInput()));
  editor         = undoSignal('');

  toggleTheme() {
    this.theme.update(t => t === 'light' ? 'dark' : 'light');
  }

  onSearch(event: Event) {
    this.rawInput.set((event.target as HTMLInputElement).value);
  }

  getVal(event: Event): string {
    return (event.target as HTMLInputElement).value;
  }
}
