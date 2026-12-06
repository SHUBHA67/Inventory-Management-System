import { Pipe, PipeTransform } from '@angular/core';

/** PARTIALLY_PAID -> "Partially Paid", ROLE_ADMIN -> "Admin" */
@Pipe({ name: 'enumLabel', standalone: true })
export class EnumLabelPipe implements PipeTransform {
  transform(value: string | null | undefined): string {
    if (!value) return '';
    return value
      .replace(/^ROLE_/, '')
      .toLowerCase()
      .split('_')
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(' ');
  }
}
