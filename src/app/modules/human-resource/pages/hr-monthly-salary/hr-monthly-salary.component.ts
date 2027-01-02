import { ChangeDetectionStrategy, Component, OnDestroy, OnInit } from '@angular/core';
import { NgxSpinnerService } from 'ngx-spinner';
import { ToastrService } from 'ngx-toastr';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { showDate } from '../../hr-date';
import { HrPayroll, HrPayrollStamp, monthName, SHEET_STATUS, taka } from '../../hr.models';
import { HrService } from '../../hr.service';

/**
 * Monthly salary (design board PayrollRun): the HR Officer writes the absent days, calculates and sends the sheet; a
 * Manager approves it or sends it back. The voucher (step 4 of the design) and payslips come with their own sessions.
 */
@Component({
  selector: 'app-hr-monthly-salary',
  templateUrl: './hr-monthly-salary.component.html',
  styleUrls: ['../../../house-keeping/pages/_hk-system.css', '../_hr.css'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class HrMonthlySalaryComponent implements OnInit, OnDestroy {
  p: HrPayroll | null = null;
  month = '';
  failed = false;
  busy = false;
  /** The reason box of Send back is open. */
  sendingBack = false;
  reason = '';
  readonly taka = taka;
  readonly monthName = monthName;
  readonly status = SHEET_STATUS;
  readonly checkText = { ok: 'Correct', look: 'Look', stop: 'Must be solved' };
  private absentSaved = '';
  private destroy$ = new Subject<void>();

  constructor(private hr: HrService, private spinner: NgxSpinnerService, private toastr: ToastrService) {}

  ngOnInit(): void {
    this.load(null);
  }

  ngOnDestroy(): void {
    this.spinner.hide();
    this.destroy$.next();
    this.destroy$.complete();
  }

  private load(month: string | null): void {
    this.spinner.show();
    this.hr.payroll(month).pipe(takeUntil(this.destroy$)).subscribe({
      next: (p) => {
        this.spinner.hide();
        this.p = p;
        this.month = p.Month;
        this.absentSaved = this.absentText();
        this.sendingBack = false;
        this.reason = '';
      },
      error: () => {
        this.spinner.hide();
        this.p = null;
        this.failed = true;
      },
    });
  }

  private absentText(): string {
    return JSON.stringify(this.p?.Rows.map((r) => r.AbsentDays || 0));
  }

  /** Absent days were typed that are not calculated yet. */
  get changed(): boolean {
    return !!this.p && this.absentText() !== this.absentSaved;
  }

  get canEdit(): boolean {
    return !!this.p?.CanPrepare && this.p.Status === 1;
  }

  get stopped(): boolean {
    return !!this.p?.Checks.some((c) => c.State === 'stop');
  }

  get allowances(): number[] {
    return this.columns('A');
  }

  get deductions(): number[] {
    return this.columns('D');
  }

  private columns(kind: 'A' | 'D'): number[] {
    return this.p!.Columns.map((c, i) => (c.Kind === kind ? i : -1)).filter((i) => i >= 0);
  }

  stamp(s: HrPayrollStamp): string {
    const [day, time] = s.At.split(' ');
    return `${s.Name || 'Unknown user'}, ${showDate(day)} ${time}`;
  }

  monthChanged(): void {
    if (this.changed && !confirm('The absent days you typed are not calculated yet. They will be lost. Go on?')) {
      // the select already shows the new month: put the old one back after this change is through
      setTimeout(() => (this.month = this.p!.Month));
      return;
    }
    this.load(this.month);
  }

  calculate(): void {
    const wrong = this.p!.Rows.find((r) => !(Number(r.AbsentDays || 0) >= 0 && Number(r.AbsentDays || 0) <= r.PaidDays && Number.isInteger(Number(r.AbsentDays || 0) * 2)));
    if (wrong) {
      this.toastr.warning(`${wrong.Name}: absent days must be whole or half days, ${wrong.PaidDays} at most.`);
      return;
    }
    const absent = this.p!.Rows.filter((r) => r.AbsentDays).map((r) => ({ EmpCode: r.EmpCode, Days: r.AbsentDays! }));
    this.run('Calculate', { Absent: absent });
  }

  send(): void {
    this.run('Send', {});
  }

  approve(): void {
    const t = this.p!.Total;
    if (confirm(`Approve the salary of ${monthName(this.p!.Month)}: ${t.Employees} employees, net ${taka(t.Net)} Taka?`)) this.run('Approve', {});
  }

  sendBack(): void {
    if (!this.reason.trim()) {
      this.toastr.warning('Write why the sheet goes back.');
      return;
    }
    this.run('SendBack', { Note: this.reason.trim() });
  }

  remove(): void {
    if (confirm(`Remove the salary sheet of ${monthName(this.p!.Month)}? The absent days are lost too.`)) this.run('Remove', {});
  }

  private run(action: 'Calculate' | 'Send' | 'Approve' | 'SendBack' | 'Remove', values: { Absent?: { EmpCode: number; Days: number }[]; Note?: string }): void {
    if (this.busy || !this.p) return;
    const { Month, Version } = this.p;
    this.busy = true;
    this.spinner.show();
    this.hr.payrollAction(action, { Month, Version, ...values }).pipe(takeUntil(this.destroy$)).subscribe({
      next: (x) => {
        this.busy = false;
        this.spinner.hide();
        if (!x.Success) {
          this.toastr.error(x.Message);
          return;
        }
        this.toastr.success(x.Message);
        this.load(Month);
      },
      error: () => {
        this.busy = false;
        this.spinner.hide();
        this.toastr.error('This was not done. Your role in HR Setup may have changed.');
      },
    });
  }
}
