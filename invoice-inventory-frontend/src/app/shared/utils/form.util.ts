import { AbstractControl, FormGroup } from '@angular/forms';

/** Reads the raw form value as a typed object (avoids "string | null" noise from typed forms). */
export function formValue<T>(form: AbstractControl): T {
  return (form as FormGroup).getRawValue() as unknown as T;
}

/** true when the control is invalid AND the user has touched/changed it. */
export function isInvalid(form: AbstractControl, name: string): boolean {
  const c = form.get(name);
  return !!c && c.invalid && (c.dirty || c.touched);
}

export function todayIso(): string {
  const d = new Date();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${m}-${day}`;
}
