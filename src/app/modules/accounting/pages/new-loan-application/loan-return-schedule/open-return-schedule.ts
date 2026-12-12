import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { LoanReturnScheduleComponent } from './loan-return-schedule.component';

/**
 * Shows the Return Schedule in a modal over the loan form (was a new browser tab).
 * The caller stores 'returnScheduleData' / 'accountTypeTitle' in localStorage first, as before.
 */
export function openReturnScheduleModal(modalService: NgbModal): void {
  const ref = modalService.open(LoanReturnScheduleComponent, {
    size: 'xl',
    scrollable: true,
    backdrop: 'static',
    windowClass: 'lnx-ret-modal',
  });
  ref.componentInstance.inModal = true;
}
