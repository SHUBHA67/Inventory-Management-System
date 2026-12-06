import { Component, inject } from '@angular/core';
import { ToastService } from '../../core/services/toast.service';

@Component({
  selector: 'app-toast-container',
  standalone: true,
  template: `
    <div class="toast-stack">
      @for (t of toasts.toasts(); track t.id) {
        <div class="alert shadow-sm py-2 px-3 mb-2 d-flex justify-content-between align-items-start"
             [class]="'alert shadow-sm py-2 px-3 mb-2 d-flex justify-content-between align-items-start alert-' + t.type"
             role="alert">
          <span class="me-2">{{ t.message }}</span>
          <button type="button" class="btn-close btn-sm" aria-label="Close" (click)="toasts.dismiss(t.id)"></button>
        </div>
      }
    </div>
  `,
})
export class ToastContainerComponent {
  toasts = inject(ToastService);
}
