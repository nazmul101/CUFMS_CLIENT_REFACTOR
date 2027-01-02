import { ChangeDetectionStrategy, Component, OnDestroy, OnInit } from '@angular/core';
import { NgxSpinnerService } from 'ngx-spinner';
import { ToastrService } from 'ngx-toastr';
import { forkJoin, Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { GlAccountItem, HrAccount, HrRules, HrSetup } from '../../hr.models';
import { HrService } from '../../hr.service';

/**
 * HR setup (design board HrSetup): ledger accounts of the salary voucher, salary rules, yearly leave and the role of
 * each HR user. One Save for the whole page; the API saves all of it or nothing.
 */
@Component({
  selector: 'app-hr-setup',
  templateUrl: './hr-setup.component.html',
  styleUrls: ['../../../house-keeping/pages/_hk-system.css', '../_hr.css'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class HrSetupComponent implements OnInit, OnDestroy {
  setup: HrSetup | null = null;
  glAccounts: GlAccountItem[] = [];
  failed = false;
  saving = false;
  /** Head code → message under its account. */
  accountErrors = new Map<number, string>();
  private glNames = new Map<number, string>();
  private saved = '';
  private destroy$ = new Subject<void>();

  constructor(private hr: HrService, private spinner: NgxSpinnerService, private toastr: ToastrService) {}

  ngOnInit(): void {
    this.spinner.show();
    forkJoin([this.hr.setup(), this.hr.glAccounts()])
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: ([setup, accounts]) => {
          this.spinner.hide();
          this.glAccounts = accounts;
          this.glNames = new Map(accounts.map((a) => [a.GlCode, a.GlName]));
          this.show(setup);
        },
        error: () => {
          this.spinner.hide();
          this.failed = true;
        },
      });
  }

  ngOnDestroy(): void {
    this.spinner.hide();
    this.destroy$.next();
    this.destroy$.complete();
  }

  private show(setup: HrSetup): void {
    this.setup = setup;
    this.saved = JSON.stringify(setup);
    this.accountErrors.clear();
    for (const a of setup.Accounts) {
      if (a.GlCode !== null && !a.GlValid) this.accountErrors.set(a.HeadCode, `${a.GlCode} is not an active account any more`);
    }
  }

  get changed(): boolean {
    return !!this.setup && JSON.stringify(this.setup) !== this.saved;
  }

  /** A typed GL code: empty = no account; a number that is not an active account stays visible with a message. */
  typeCode(a: HrAccount, input: HTMLInputElement): void {
    const text = input.value.trim();
    if (!text) return this.setCode(a, null);
    const code = /^\d{1,9}$/.test(text) ? Number(text) : NaN;
    if (this.glNames.has(code)) return this.setCode(a, code);
    a.GlCode = null;
    a.GlName = null;
    this.accountErrors.set(a.HeadCode, `${text} is not an active account`);
  }

  setCode(a: HrAccount, code: number | null): void {
    a.GlCode = code;
    a.GlName = code === null ? null : this.glNames.get(code) ?? null;
    a.GlValid = code !== null;
    this.accountErrors.delete(a.HeadCode);
  }

  statusOf(a: HrAccount): 'bad' | 'ok' | 'warn' {
    return this.accountErrors.has(a.HeadCode) ? 'bad' : a.GlCode === null ? 'warn' : 'ok';
  }

  /** First thing that stops a save (the API checks the same), or null. */
  problem(): string | null {
    const r: HrRules = this.setup!.Rules;
    const whole = (v: number | null, min: number, max: number) => v !== null && Number.isInteger(v) && v >= min && v <= max;
    if (this.accountErrors.size) return 'Correct the accounts marked in red first.';
    if (!whole(r.SalaryMonthDays, 1, 31)) return 'Days in a salary month must be 1 to 31.';
    for (const pf of [r.PfPercent, r.PfOfficePercent]) {
      if (pf === null || pf < 0 || pf > 100) return 'Provident fund percent must be 0 to 100.';
      if (!/^\d+(\.\d{1,2})?$/.test(String(pf))) return 'Provident fund percent can have two decimals at most.';
    }
    if (![r.CasualLeaveDays, r.SickLeaveDays, r.EarnedLeaveDays].every((d) => whole(d, 0, 366)))
      return 'Yearly leave must be 0 to 366 days.';
    return null;
  }

  save(): void {
    if (!this.setup || this.saving) return;
    const problem = this.problem();
    if (problem) {
      this.toastr.warning(problem);
      return;
    }
    this.saving = true;
    this.spinner.show();
    this.hr.saveSetup(this.setup).pipe(takeUntil(this.destroy$)).subscribe({
      next: (x) => {
        this.saving = false;
        this.spinner.hide();
        if (!x.Success) {
          this.toastr.error(x.Message);
          return;
        }
        this.toastr.success(x.Message);
        // Read back what is stored, so the page shows the saved values and no longer says "not saved yet".
        this.saved = JSON.stringify(this.setup);
        this.hr.setup().pipe(takeUntil(this.destroy$)).subscribe({ next: (stored) => this.show(stored), error: () => undefined });
      },
      error: () => {
        this.saving = false;
        this.spinner.hide();
        this.toastr.error('HR setup was not saved.');
      },
    });
  }
}
