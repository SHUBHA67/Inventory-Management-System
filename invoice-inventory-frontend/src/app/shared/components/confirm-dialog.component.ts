import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ConfirmService } from '../../core/services/confirm.service';

/** Global modal, opened through ConfirmService.confirm() / prompt(). Mounted once in AppComponent. */
@Component({
  selector: 'app-confirm-dialog',
  standalone: true,
  imports: [FormsModule],
  template: `
    @if (svc.state(); as s) {
      <div class="modal-backdrop fade show" style="z-index:2100"></div>
      <div class="modal d-block" tabindex="-1" style="z-index:2110">
        <div class="modal-dialog modal-dialog-centered">
          <div class="modal-content">
            <div class="modal-header">
              <h5 class="modal-title">{{ s.opts.title || 'Please confirm' }}</h5>
              <button type="button" class="btn-close" (click)="close(false)"></button>
            </div>
            <div class="modal-body">
              <p class="mb-2">{{ s.opts.message }}</p>
              @if (s.opts.inputLabel) {
                <label class="form-label small text-muted">{{ s.opts.inputLabel }}</label>
                <textarea class="form-control" rows="2" [(ngModel)]="text" maxlength="255" autofocus></textarea>
              }
            </div>
            <div class="modal-footer">
              <button type="button" class="btn btn-outline-secondary" (click)="close(false)">Cancel</button>
              <button type="button" class="btn"
                      [class]="'btn ' + (s.opts.danger ? 'btn-danger' : 'btn-primary')"
                      [disabled]="!!s.opts.inputRequired && !text.trim()"
                      (click)="close(true)">
                {{ s.opts.confirmText || 'Confirm' }}
              </button>
            </div>
          </div>
        </div>
      </div>
    }
  `,
})
export class ConfirmDialogComponent {
  svc = inject(ConfirmService);
  text = '';

  close(ok: boolean): void {
    const value = this.text.trim();
    this.text = '';
    this.svc.close(ok, value);
  }
}
