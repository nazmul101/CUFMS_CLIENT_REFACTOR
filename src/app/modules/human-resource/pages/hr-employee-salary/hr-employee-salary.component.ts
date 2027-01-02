import { ChangeDetectionStrategy, Component, Input, OnChanges, OnDestroy, OnInit, SimpleChanges } from '@angular/core';
import { NgxSpinnerService } from 'ngx-spinner';
import { ToastrService } from 'ngx-toastr';
import { of, Subject } from 'rxjs';
import { catchError, debounceTime, switchMap, takeUntil } from 'rxjs/operators';
import { fromDate, showDate, toDate } from '../../hr-date';
import { basicAt, HrBasic, HrEmployeeSalary, HrPayScale, HrSalaryException, HrSalaryResult, taka } from '../../hr.models';
import { HrService } from '../../hr.service';

interface ItemChoice {
  ItemNo: number;
  Name: string;
  Calc: 'P' | 'F';
  standard: string;
  /** std = like everybody, own = a different rate, no = does not get it */
  mode: 'std' | 'own' | 'no';
  rate: number | null;
}

/** Salary tab of an employee: basic salary with the date it counts from, exceptions, and the full-month result. */
@Component({
  selector: 'app-hr-employee-salary',
  templateUrl: './hr-employee-salary.component.html',
  styleUrls: ['../../../house-keeping/pages/_hk-system.css', '../_hr.css'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class HrEmployeeSalaryComponent implements OnInit, OnChanges, OnDestroy {
  @Input({ required: true }) code!: number;
  /** Version of the employee: a saved service type or designation changes the result. */
  @Input() version = 0;
  @Input() joinDate = '';
  @Input() today: string | null = null;
  s: HrEmployeeSalary | null = null;
  failed = false;
  saving = false;
  basic: { from: Date | null; amount: number | null; scale: HrPayScale | null; step: number | null } = { from: null, amount: null, scale: null, step: null };
  items: ItemChoice[] = [];
  result: HrSalaryResult | null = null;
  problem = '';
  readonly taka = taka;
  readonly showDate = showDate;
  readonly basicAt = basicAt;
  readonly dateConfig = { dateInputFormat: 'DD/MM/YYYY', containerClass: 'theme-default' };
  private saved = '';
  private savedBasic = '';
  private try$ = new Subject<void>();
  private destroy$ = new Subject<void>();

  constructor(private hr: HrService, private spinner: NgxSpinnerService, private toastr: ToastrService) {}

  ngOnInit(): void {
    this.try$
      .pipe(
        debounceTime(300),
        switchMap(() => {
          const body = this.body();
          if (typeof body === 'string') return of({ Success: false, Message: body, Result: null });
          return this.hr
            .saveEmployeeSalary(this.code, body, true)
            .pipe(catchError(() => of({ Success: false, Message: 'The salary could not be calculated.', Result: null })));
        }),
        takeUntil(this.destroy$)
      )
      .subscribe((x) => {
        this.result = x.Result;
        this.problem = x.Success ? '' : x.Message;
      });
  }

  ngOnChanges(changes: SimpleChanges): void {
    // the employee was saved while the salary has input that is not saved: keep the input, calculate again
    if (!changes.code && this.changed) this.touch();
    else this.load();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private load(): void {
    this.hr.employeeSalary(this.code).pipe(takeUntil(this.destroy$)).subscribe({
      next: (s) => this.show(s),
      error: () => (this.failed = true),
    });
  }

  private show(s: HrEmployeeSalary): void {
    this.s = s;
    this.result = s.Result;
    this.problem = '';
    this.basic = {
      from: toDate(s.Current || s.History.length ? this.today : this.joinDate),
      amount: s.Current?.Basic ?? null,
      scale: s.Scales.find((x) => x.ScaleNo === s.Current?.ScaleNo) ?? null,
      step: s.Current?.Step ?? null,
    };
    const own = new Map(s.Exceptions.map((x) => [x.ItemNo, x.Rate]));
    const all = [
      { ItemNo: 0, Name: 'Provident fund', Calc: 'P' as const, Rate: s.Rules.PfPercent, AppliesTo: s.Rules.PfService ? 1 : 0, IsActive: true },
      ...s.Items,
    ];
    this.items = all
      .filter((i) => i.IsActive || own.has(i.ItemNo))
      .map((i) => ({
        ItemNo: i.ItemNo,
        Name: i.Name,
        Calc: i.Calc,
        standard: (i.Calc === 'P' ? `${i.Rate}%` : taka(i.Rate)) + (i.IsActive ? (i.AppliesTo ? ', some employees only' : '') : ', not in use'),
        mode: !own.has(i.ItemNo) ? 'std' : own.get(i.ItemNo) === null ? 'no' : 'own',
        rate: own.get(i.ItemNo) ?? null,
      }));
    this.savedBasic = this.basicText();
    this.saved = JSON.stringify(this.items);
  }

  private basicText(): string {
    const b = this.basic;
    return JSON.stringify([b.from, b.amount, b.scale?.ScaleNo ?? null, b.step]);
  }

  get changed(): boolean {
    return !!this.s?.CanEdit && (this.basicText() !== this.savedBasic || JSON.stringify(this.items) !== this.saved);
  }

  get steps(): number[] {
    const x = this.basic.scale;
    return x ? Array.from({ length: (x.Steps ?? 0) + (x.Steps2 ?? 0) + 1 }, (_, i) => i) : [];
  }

  get scales(): HrPayScale[] {
    return this.s!.Scales.filter((x) => x.IsActive || x === this.basic.scale);
  }

  scaleName(no: number | null): string {
    return this.s!.Scales.find((x) => x.ScaleNo === no)?.Name ?? '';
  }

  scaleChanged(): void {
    this.basic.step = this.basic.scale ? 0 : null;
    this.stepChanged();
  }

  stepChanged(): void {
    if (this.basic.scale && this.basic.step !== null) this.basic.amount = basicAt(this.basic.scale, this.basic.step);
  }

  touch(): void {
    if (this.s?.CanEdit) this.try$.next();
  }

  /** What is sent, or the message that stops it. */
  private body(): { Version: number; Basic: HrBasic | null; Exceptions: HrSalaryException[] } | string {
    let basic: HrBasic | null = null;
    if (this.basicText() !== this.savedBasic) {
      const from = fromDate(this.basic.from);
      if (!from) return 'Give the date from which the basic salary counts, as day/month/year.';
      if (!this.basic.amount) return 'Give the basic salary.';
      basic = { FromDate: from, Basic: this.basic.amount, ScaleNo: this.basic.scale?.ScaleNo ?? null, Step: this.basic.scale ? this.basic.step : null };
    }
    const missing = this.items.find((i) => i.mode === 'own' && !i.rate);
    if (missing) return `${missing.Name}: give the rate for this employee.`;
    return {
      Version: this.s!.Version,
      Basic: basic,
      Exceptions: this.items.filter((i) => i.mode !== 'std').map((i) => ({ ItemNo: i.ItemNo, Rate: i.mode === 'own' ? i.rate : null })),
    };
  }

  save(): void {
    if (this.saving) return;
    const body = this.body();
    if (typeof body === 'string') {
      this.toastr.warning(body);
      return;
    }
    this.saving = true;
    this.spinner.show();
    this.hr.saveEmployeeSalary(this.code, body, false).pipe(takeUntil(this.destroy$)).subscribe({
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
        this.toastr.error('The salary was not saved.');
      },
    });
  }

  remove(h: HrBasic): void {
    if (this.changed && !confirm('You have changes here that are not saved. They will be lost. Go on?')) return;
    if (!confirm(`Remove the basic salary ${taka(h.Basic)} from ${showDate(h.FromDate)}?`)) return;
    this.hr.deleteBasic(this.code, h.FromDate!).pipe(takeUntil(this.destroy$)).subscribe({
      next: (x) => {
        if (x.Success) this.toastr.success(x.Message);
        else this.toastr.error(x.Message);
        this.load();
      },
      error: () => this.toastr.error('The basic salary was not removed.'),
    });
  }
}
