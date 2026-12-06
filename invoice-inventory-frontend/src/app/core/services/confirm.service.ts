import { Injectable, signal } from '@angular/core';

export interface ConfirmOptions {
  title?: string;
  message: string;
  confirmText?: string;
  danger?: boolean;
  inputLabel?: string;     // when set, the dialog shows a text box (used by prompt())
  inputRequired?: boolean;
}

export interface ConfirmState {
  opts: ConfirmOptions;
  resolve: (result: { ok: boolean; value: string }) => void;
}

/** Programmatic confirmation dialogs: `if (await confirm.confirm({...})) { ... }` */
@Injectable({ providedIn: 'root' })
export class ConfirmService {
  readonly state = signal<ConfirmState | null>(null);

  confirm(opts: ConfirmOptions): Promise<boolean> {
    return new Promise((resolve) => this.state.set({ opts, resolve: (r) => resolve(r.ok) }));
  }

  /** Asks for a text (e.g. a cancellation reason). Resolves to null when dismissed. */
  prompt(opts: ConfirmOptions): Promise<string | null> {
    return new Promise((resolve) =>
      this.state.set({
        opts: { ...opts, inputLabel: opts.inputLabel ?? 'Reason', inputRequired: true },
        resolve: (r) => resolve(r.ok ? r.value : null),
      })
    );
  }

  close(ok: boolean, value = ''): void {
    const s = this.state();
    this.state.set(null);
    s?.resolve({ ok, value });
  }
}
