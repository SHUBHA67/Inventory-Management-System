import { Component, Input } from '@angular/core';
import { EnumLabelPipe } from '../pipes/enum-label.pipe';

@Component({
  selector: 'app-status-badge',
  standalone: true,
  imports: [EnumLabelPipe],
  template: `<span [class]="'badge ' + css">{{ status | enumLabel }}</span>`,
})
export class StatusBadgeComponent {
  @Input() status = '';

  get css(): string {
    switch (this.status) {
      case 'PAID':
      case 'FINALIZED':
      case 'RECEIVED':
        return 'text-bg-success';
      case 'PARTIALLY_PAID':
      case 'PENDING':
        return 'text-bg-warning';
      case 'DRAFT':
        return 'text-bg-secondary';
      case 'UNPAID':
        return 'text-bg-danger';
      case 'CANCELLED':
        return 'text-bg-dark';
      default:
        return 'text-bg-light border';
    }
  }
}
