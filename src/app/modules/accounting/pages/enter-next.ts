/**
 * Enter moves the cursor to the next field of the same form, as on Account Opening Maintenance and
 * New Loan Application (a keydown handler: keyCode 13, then focus() on the next field).
 *
 * `order` lists the formControlNames in Enter order. A field that is not shown (@if) or is disabled /
 * read-only is skipped; on the last field the cursor stays. preventDefault stops the browser's implicit
 * form submission, which would otherwise press the form's first button (Add on the guarantor tabs).
 * The field's own (change) / (focusout) lookups still run: moving the focus fires them.
 */
export function focusNextOnEnter(e: KeyboardEvent, order: string[]): void {
  if (e.keyCode != 13) return;
  e.preventDefault();
  const field = e.target as HTMLElement;
  const form = field.closest('form');
  const at = order.indexOf(field.getAttribute('formcontrolname'));
  if (!form || at < 0) return;
  for (const name of order.slice(at + 1)) {
    const next = form.querySelector(`[formcontrolname="${name}"]`) as HTMLInputElement;
    if (next && !next.disabled && !next.readOnly) {
      next.focus();
      return;
    }
  }
}
