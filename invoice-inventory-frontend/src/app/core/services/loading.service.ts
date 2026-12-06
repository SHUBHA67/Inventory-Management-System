import { Injectable, computed, signal } from '@angular/core';

/** Counts in-flight HTTP requests so the layout can show a loading bar. */
@Injectable({ providedIn: 'root' })
export class LoadingService {
  private count = signal(0);
  readonly active = computed(() => this.count() > 0);

  inc(): void { this.count.update((c) => c + 1); }
  dec(): void { this.count.update((c) => Math.max(0, c - 1)); }
}
