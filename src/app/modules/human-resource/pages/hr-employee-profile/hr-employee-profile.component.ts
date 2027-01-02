import { ChangeDetectionStrategy, Component, Input, OnChanges, OnDestroy, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { NgxSpinnerService } from 'ngx-spinner';
import { ToastrService } from 'ngx-toastr';
import { forkJoin, of, Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { fromDate, showDate, toDate } from '../../hr-date';
import { HrEmployee, HrEmployeeLookups, HrEmployeeRow, HrMember } from '../../hr.models';
import { HrService } from '../../hr.service';
import { HrEmployeeSalaryComponent } from '../hr-employee-salary/hr-employee-salary.component';

type DateField = 'BirthDate' | 'JoinDate' | 'ConfirmDate' | 'EffectiveDate';
const DATE_NAMES: Record<DateField, string> = {
  BirthDate: 'Date of birth',
  JoinDate: 'Joining date',
  ConfirmDate: 'Confirmation date',
  EffectiveDate: 'The date of the change',
};

/** One employee (design board EmployeeProfile). Leave comes with the session that builds it. */
@Component({
  selector: 'app-hr-employee-profile',
  templateUrl: './hr-employee-profile.component.html',
  styleUrls: ['../../../house-keeping/pages/_hk-system.css', '../_hr.css'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class HrEmployeeProfileComponent implements OnChanges, OnDestroy {
  @Input() code = 'new';
  e: HrEmployee | null = null;
  lookups!: HrEmployeeLookups;
  others: HrEmployeeRow[] = [];
  failed = false;
  saving = false;
  tab: 'job' | 'education' | 'nominee' | 'salary' = 'job';
  /** Kept alive after the first visit, so unsaved salary input survives a look at another tab. */
  salaryOpened = false;
  @ViewChild(HrEmployeeSalaryComponent) salary?: HrEmployeeSalaryComponent;
  dates: Record<DateField, Date | null> = { BirthDate: null, JoinDate: null, ConfirmDate: null, EffectiveDate: null };
  member: HrMember | null = null;
  memberProblem = '';
  photoUrl: string | null = null;
  readonly showDate = showDate;
  readonly dateConfig = { dateInputFormat: 'DD/MM/YYYY', containerClass: 'theme-default' };
  private old: HrEmployee | null = null;
  private saved = '';
  private load$ = new Subject<void>();

  constructor(
    private hr: HrService,
    private route: ActivatedRoute,
    private router: Router,
    private spinner: NgxSpinnerService,
    private toastr: ToastrService
  ) {}

  ngOnChanges(): void {
    this.tab = 'job';
    this.salaryOpened = false;
    this.load();
  }

  ngOnDestroy(): void {
    this.spinner.hide();
    this.load$.next();
    this.load$.complete();
    this.setPhoto(null);
  }

  get isNew(): boolean {
    return !this.e?.Version;
  }

  private load(): void {
    this.load$.next();
    this.failed = false;
    this.spinner.show();
    forkJoin([
      this.hr.employeeLookups(),
      this.hr.employees(),
      this.code === 'new' ? of(null) : this.hr.employee(Number(this.code)),
    ])
      .pipe(takeUntil(this.load$))
      .subscribe({
        next: ([lookups, all, employee]) => {
          this.spinner.hide();
          this.lookups = lookups;
          this.show(employee ?? this.blank());
          this.others = all.filter((x) => x.EmpCode !== employee?.EmpCode && (x.Status === 1 || x.EmpCode === employee?.ReportsTo));
        },
        error: () => {
          this.spinner.hide();
          this.e = null;
          this.failed = true;
        },
      });
  }

  private blank(): HrEmployee {
    return {
      EmpCode: this.lookups.NextCode, Version: 0, Name: null, NameBangla: null, FatherName: null, MotherName: null, BirthDate: null,
      Gender: null, BloodGroup: null, NationalId: null, Mobile: null, PresentAddress: null, PermanentAddress: null,
      DepartmentCode: 0, DesignationCode: 0, ServiceType: 1, JoinDate: null, ConfirmDate: null, ReportsTo: null, PayBy: 1,
      BankName: null, BankAccount: null, MemType: null, MemNo: null, AccNo: null, Status: 1, LeftDate: null, Education: [], Nominees: [],
      EffectiveDate: null, Correction: false, DepartmentName: null, DesignationName: null, MemberName: null, HasPhoto: false, History: [],
    };
  }

  private show(e: HrEmployee): void {
    this.e = e;
    this.old = JSON.parse(JSON.stringify(e));
    for (const f of Object.keys(this.dates) as DateField[]) this.dates[f] = toDate(e[f]);
    this.dates.EffectiveDate = toDate(this.lookups.Today);
    if (!e.MemType && this.lookups.MemberTypes.length === 1) e.MemType = this.lookups.MemberTypes[0].Code;
    this.saved = this.snapshot();
    this.member = null;
    this.memberProblem = '';
    if (e.MemNo) this.findMember();
    this.setPhoto(null);
    if (e.HasPhoto)
      this.hr.photo(e.EmpCode!).pipe(takeUntil(this.load$)).subscribe({ next: (b) => this.setPhoto(b), error: () => undefined });
  }

  private snapshot(): string {
    return JSON.stringify([this.e, this.dates.BirthDate, this.dates.JoinDate, this.dates.ConfirmDate]);
  }

  get changed(): boolean {
    return !!this.e && this.snapshot() !== this.saved;
  }

  get jobChanged(): boolean {
    const e = this.e!, o = this.old!;
    return !this.isNew && (e.DepartmentCode !== o.DepartmentCode || e.DesignationCode !== o.DesignationCode || e.ServiceType !== o.ServiceType);
  }

  get statusChanged(): boolean {
    return !this.isNew && this.e!.Status !== this.old!.Status;
  }

  get title(): string {
    return this.e?.Name?.trim() || (this.isNew ? 'New employee' : '');
  }

  nameOf(list: { Code: number; Name: string }[], code: number): string {
    return list.find((x) => x.Code === code)?.Name ?? '';
  }

  hasCode(list: { Code: number }[], code: number): boolean {
    return !code || list.some((x) => x.Code === code);
  }

  /** Member number typed: show whose it is and offer the open savings accounts. */
  memberChanged(): void {
    this.e!.AccNo = null;
    this.member = null;
    this.memberProblem = '';
    if (this.e!.MemNo) this.findMember();
  }

  private findMember(): void {
    const { MemType: type, MemNo: no } = this.e!;
    if (!type) {
      this.memberProblem = 'Choose the member type.';
      return;
    }
    this.hr.member(type, no!).pipe(takeUntil(this.load$)).subscribe({
      next: (m) => {
        if (this.e?.MemType !== type || this.e?.MemNo !== no) return; // typed on meanwhile
        this.member = m;
        this.memberProblem = m ? '' : `Member ${type}-${no} does not exist in your branch.`;
      },
      error: () => (this.memberProblem = 'The member could not be looked up.'),
    });
  }

  /** The stored account is not open any more: still show it, so it is not lost silently. */
  get closedAccount(): number | null {
    const no = this.e!.AccNo;
    return no && this.member && !this.member.Accounts.some((a) => a.AccNo === no) ? no : null;
  }

  get shareTotal(): number {
    return Math.round(this.e!.Nominees.reduce((s, n) => s + (Number(n.Share) || 0), 0) * 100) / 100;
  }

  addEducation(): void {
    this.e!.Education.push({ Degree: null, Institute: null, PassYear: null, Result: null });
  }

  addNominee(): void {
    const left = Math.max(0, Math.round((100 - this.shareTotal) * 100) / 100);
    this.e!.Nominees.push({ Name: null, Relation: null, Mobile: null, Share: left || null });
  }

  private setPhoto(b: Blob | null): void {
    if (this.photoUrl) URL.revokeObjectURL(this.photoUrl);
    this.photoUrl = b ? URL.createObjectURL(b) : null;
  }

  uploadPhoto(input: HTMLInputElement): void {
    const file = input.files?.[0];
    input.value = '';
    if (!file) return;
    this.hr.savePhoto(this.e!.EmpCode!, file).pipe(takeUntil(this.load$)).subscribe({
      next: (x) => {
        if (!x.Success) {
          this.toastr.error(x.Message);
          return;
        }
        this.toastr.success(x.Message);
        this.setPhoto(file);
      },
      error: () => this.toastr.error('The photo was not saved. The file can be 10 MB at most.'),
    });
  }

  removePhoto(): void {
    if (!confirm('Remove the photo?')) return;
    this.hr.deletePhoto(this.e!.EmpCode!).pipe(takeUntil(this.load$)).subscribe({
      next: (x) => (x.Success ? this.setPhoto(null) : this.toastr.error(x.Message)),
      error: () => this.toastr.error('The photo was not removed.'),
    });
  }

  back(): void {
    if ((this.changed || this.salary?.changed) && !confirm('You have changes that are not saved. Leave without saving?')) return;
    this.router.navigate([], { relativeTo: this.route, queryParams: {} });
  }

  save(): void {
    if (!this.e || this.saving) return;
    const e: HrEmployee = { ...this.e };
    for (const f of Object.keys(this.dates) as DateField[]) {
      const text = fromDate(this.dates[f]);
      if (text === undefined) {
        this.toastr.warning(`${DATE_NAMES[f]} is not correct. Write it as day/month/year.`);
        return;
      }
      e[f] = text;
    }
    if (!e.MemNo) e.MemType = e.MemNo = e.AccNo = null;
    this.saving = true;
    this.spinner.show();
    this.hr.saveEmployee(e).pipe(takeUntil(this.load$)).subscribe({
      next: (x) => {
        this.saving = false;
        this.spinner.hide();
        if (!x.Success) {
          this.toastr.error(x.Message);
          return;
        }
        this.toastr.success(x.Message);
        if (this.code === 'new') {
          this.saved = this.snapshot();
          this.router.navigate([], { relativeTo: this.route, queryParams: { code: e.EmpCode }, replaceUrl: true });
        } else this.load();
      },
      error: () => {
        this.saving = false;
        this.spinner.hide();
        this.toastr.error('The employee was not saved.');
      },
    });
  }
}
