import { ChangeDetectionStrategy, Component, OnDestroy, OnInit } from '@angular/core';
import { NgxSpinnerService } from 'ngx-spinner';
import { ToastrService } from 'ngx-toastr';
import { of, Subject } from 'rxjs';
import { catchError, debounceTime, switchMap, takeUntil } from 'rxjs/operators';
import { basicAt, HrPayScale, HrSalaryItem, HrSalaryResult, HrSalaryStructure, taka } from '../../hr.models';
import { HrService } from '../../hr.service';

/**
 * Salary structure (design board SalarySetup): allowances, deductions, pay scales, and a trial calculation with the
 * values on the screen. The API calculates, so the trial and the monthly sheet can never differ.
 */
@Component({
  selector: 'app-hr-salary-structure',
  templateUrl: './hr-salary-structure.component.html',
  styleUrls: ['../../../house-keeping/pages/_hk-system.css', '../_hr.css'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class HrSalaryStructureComponent implements OnInit, OnDestroy {
  s: HrSalaryStructure | null = null;
  failed = false;
  saving = false;
  trial = { ServiceType: 1, DesignationCode: 0, Basic: 28000 as number | null, AbsentDays: 0 as number | null };
  result: HrSalaryResult | null = null;
  trialProblem = '';
  readonly kinds = [
    { kind: 'A' as const, title: 'Allowances', add: 'Add allowance' },
    { kind: 'D' as const, title: 'Deductions', add: 'Add deduction' },
  ];
  private saved = '';
  private try$ = new Subject<void>();
  private destroy$ = new Subject<void>();

  constructor(private hr: HrService, private spinner: NgxSpinnerService, private toastr: ToastrService) {}

  ngOnInit(): void {
    this.try$
      .pipe(
        debounceTime(300),
        switchMap(() =>
          this.hr
            .trySalary({ ...this.trial, Items: this.s!.Items.map((i) => ({ ...i, Rate: i.Rate ?? 0 })), Basic: this.trial.Basic ?? 0, AbsentDays: this.trial.AbsentDays ?? 0 })
            .pipe(catchError(() => of({ Success: false, Message: 'The salary could not be calculated.', Result: null })))
        ),
        takeUntil(this.destroy$)
      )
      .subscribe((x) => {
        this.result = x.Result;
        this.trialProblem = x.Success ? '' : x.Message;
      });
    this.load();
  }

  ngOnDestroy(): void {
    this.spinner.hide();
    this.destroy$.next();
    this.destroy$.complete();
  }

  private load(): void {
    this.spinner.show();
    this.hr.salaryStructure().pipe(takeUntil(this.destroy$)).subscribe({
      next: (s) => {
        this.spinner.hide();
        this.s = s;
        this.saved = JSON.stringify(s);
        this.try$.next();
      },
      error: () => {
        this.spinner.hide();
        this.failed = true;
      },
    });
  }

  get changed(): boolean {
    return !!this.s && JSON.stringify(this.s) !== this.saved;
  }

  /** Any input on the page changed: calculate again. */
  touch(): void {
    if (this.s) this.try$.next();
  }

  itemsOf(kind: 'A' | 'D'): HrSalaryItem[] {
    return this.s!.Items.filter((i) => i.Kind === kind);
  }

  addItem(kind: 'A' | 'D'): void {
    this.s!.Items.push({ ItemNo: 0, Kind: kind, Name: '', Calc: 'F', Rate: null, AppliesTo: 0, AppliesCode: null, IsActive: true });
    this.touch();
  }

  removeItem(i: HrSalaryItem): void {
    this.s!.Items.splice(this.s!.Items.indexOf(i), 1);
    this.touch();
  }

  addScale(): void {
    this.s!.Scales.push({ ScaleNo: 0, Name: '', StartBasic: null, Increment: null, Steps: null, Increment2: 0, Steps2: 0, IsActive: true });
  }

  removeScale(x: HrPayScale): void {
    this.s!.Scales.splice(this.s!.Scales.indexOf(x), 1);
  }

  lastBasic(x: HrPayScale): string {
    return x.StartBasic ? taka(basicAt(x, (Number(x.Steps) || 0) + (Number(x.Steps2) || 0))) : '';
  }

  /** AppliesTo and AppliesCode as one choice. */
  applies(i: HrSalaryItem): string {
    return `${i.AppliesTo}:${i.AppliesCode ?? ''}`;
  }

  setApplies(i: HrSalaryItem, value: string): void {
    const [to, code] = value.split(':');
    i.AppliesTo = Number(to);
    i.AppliesCode = code ? Number(code) : null;
  }

  deletedDesignation(i: HrSalaryItem): boolean {
    return i.AppliesTo === 2 && !this.s!.Designations.some((d) => d.Code === i.AppliesCode);
  }

  pfFor(): string {
    const who = this.s!.Rules.PfService;
    return who === 0 ? 'All employees' : `${this.s!.ServiceTypes.find((x) => x.Code === who)?.Name ?? ''} only`;
  }

  save(): void {
    if (!this.s || this.saving) return;
    const s = this.s;
    if (s.Items.some((i) => !i.Rate) || s.Scales.some((x) => !x.StartBasic)) {
      this.toastr.warning('Fill in the amount or percent of every row first.');
      return;
    }
    for (const x of s.Scales) for (const f of ['Increment', 'Steps', 'Increment2', 'Steps2'] as const) x[f] = x[f] ?? 0;
    this.saving = true;
    this.spinner.show();
    this.hr.saveSalaryStructure(s).pipe(takeUntil(this.destroy$)).subscribe({
      next: (x) => {
        this.saving = false;
        this.spinner.hide();
        if (!x.Success) {
          this.toastr.error(x.Message);
          return;
        }
        this.toastr.success(x.Message);
        this.load();
      },
      error: () => {
        this.saving = false;
        this.spinner.hide();
        this.toastr.error('The salary structure was not saved. Your role in HR Setup may have changed.');
      },
    });
  }
}
