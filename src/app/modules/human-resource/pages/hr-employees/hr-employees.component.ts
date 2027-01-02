import { ChangeDetectionStrategy, Component, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { NgxSpinnerService } from 'ngx-spinner';
import { ToastrService } from 'ngx-toastr';
import { forkJoin, Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { showDate } from '../../hr-date';
import { CodeName, HrEmployeeRow, HrImportResult, taka } from '../../hr.models';
import { HrService } from '../../hr.service';

/**
 * Employees (design board Employees): list, search and Excel import. ?code=1003 or ?code=new opens the profile on the
 * same route, so the left menu stays on Employees and the search is still there on the way back.
 */
@Component({
  selector: 'app-hr-employees',
  templateUrl: './hr-employees.component.html',
  styleUrls: ['../../../house-keeping/pages/_hk-system.css', '../_hr.css'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class HrEmployeesComponent implements OnInit, OnDestroy {
  rows: HrEmployeeRow[] = [];
  departments: CodeName[] = [];
  serviceTypes: CodeName[] = [];
  seeSalary = false;
  loaded = false;
  failed = false;
  search = '';
  department = 0;
  serviceType = 0;
  status = 1;
  /** null = list, 'new' or an employee code = profile. */
  code: string | null = null;

  importing = false;
  file: File | null = null;
  result: HrImportResult | null = null;
  busy = false;
  readonly showDate = showDate;
  readonly taka = taka;
  private destroy$ = new Subject<void>();

  constructor(
    private hr: HrService,
    private route: ActivatedRoute,
    private router: Router,
    private spinner: NgxSpinnerService,
    private toastr: ToastrService
  ) {}

  ngOnInit(): void {
    this.route.queryParamMap.pipe(takeUntil(this.destroy$)).subscribe((q) => {
      this.code = q.get('code');
      if (!this.code) this.load();
    });
  }

  ngOnDestroy(): void {
    this.spinner.hide();
    this.destroy$.next();
    this.destroy$.complete();
  }

  load(): void {
    this.spinner.show();
    forkJoin([this.hr.employees(), this.hr.employeeLookups()])
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: ([rows, lookups]) => {
          this.spinner.hide();
          this.rows = rows;
          this.departments = lookups.Departments;
          this.serviceTypes = lookups.ServiceTypes;
          this.seeSalary = lookups.SeeSalary;
          this.loaded = true;
        },
        error: () => {
          this.spinner.hide();
          this.failed = true;
        },
      });
  }

  get shown(): HrEmployeeRow[] {
    const text = this.search.trim().toLowerCase();
    return this.rows.filter(
      (r) =>
        (!this.status || r.Status === this.status) &&
        (!this.department || r.DepartmentCode === this.department) &&
        (!this.serviceType || r.ServiceType === this.serviceType) &&
        (!text || String(r.EmpCode).startsWith(text) || r.Name.toLowerCase().includes(text) || (r.NameBangla ?? '').includes(text))
    );
  }

  serviceName(code: number): string {
    return this.serviceTypes.find((x) => x.Code === code)?.Name ?? '';
  }

  initials(name: string): string {
    const parts = name.trim().split(/\s+/);
    return ((parts[0]?.[0] ?? '') + (parts[1]?.[0] ?? '')).toUpperCase();
  }

  open(code: number | 'new'): void {
    this.router.navigate([], { relativeTo: this.route, queryParams: { code } });
  }

  openImport(): void {
    this.importing = true;
    this.file = null;
    this.result = null;
  }

  downloadForm(): void {
    this.hr.importForm().pipe(takeUntil(this.destroy$)).subscribe({
      next: (blob) => {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'employees.xlsx';
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 10000);
      },
      error: () => this.toastr.error('The form could not be downloaded.'),
    });
  }

  pick(input: HTMLInputElement): void {
    this.file = input.files?.[0] ?? null;
    this.result = null;
    if (this.file) this.send(true);
  }

  send(checkOnly: boolean): void {
    if (!this.file || this.busy) return;
    this.busy = true;
    this.spinner.show();
    this.hr.importEmployees(this.file, checkOnly).pipe(takeUntil(this.destroy$)).subscribe({
      next: (x) => {
        this.busy = false;
        this.spinner.hide();
        this.result = x;
        if (!checkOnly && x.Success) {
          this.toastr.success(x.Message);
          this.importing = false;
          this.load();
        }
      },
      error: () => {
        this.busy = false;
        this.spinner.hide();
        this.toastr.error('The file could not be read. If it was changed after you chose it, choose it again.');
      },
    });
  }
}
