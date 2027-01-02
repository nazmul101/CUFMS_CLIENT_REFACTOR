import { ChangeDetectionStrategy, Component, OnDestroy, OnInit } from '@angular/core';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { HrHome, monthName, SHEET_STATUS, taka } from '../../hr.models';
import { HrService } from '../../hr.service';

interface SetupStep {
  title: string;
  text: string;
  done: boolean;
}

/**
 * HR home (design board Main). Shows only what exists: the cards for attendance and leave come with the
 * sessions that build those screens.
 */
@Component({
  selector: 'app-hr-home',
  templateUrl: './hr-home.component.html',
  styleUrls: ['../../../house-keeping/pages/_hk-system.css', '../_hr.css'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class HrHomeComponent implements OnInit, OnDestroy {
  home: HrHome | null = null;
  failed = false;
  steps: SetupStep[] = [];
  readonly taka = taka;
  readonly monthName = monthName;
  readonly sheetStatus = SHEET_STATUS;
  private destroy$ = new Subject<void>();

  constructor(private hr: HrService) {}

  ngOnInit(): void {
    this.hr.home().pipe(takeUntil(this.destroy$)).subscribe({
      next: (h) => {
        this.home = h;
        this.steps = [
          {
            title: 'Employees',
            text: h.Employees ? `${h.Employees} working` : 'Add them one by one or import them from Excel.',
            done: h.Employees > 0,
          },
          {
            title: 'Salary rules and yearly leave',
            text: h.RulesSaved ? 'Saved' : 'Standard values are in use. Check them and save once.',
            done: h.RulesSaved,
          },
          {
            title: 'Salary structure',
            text: h.StructureSaved ? 'Saved' : 'Standard allowances are in use. Check them and save once.',
            done: h.StructureSaved,
          },
          {
            title: 'Basic salary of each employee',
            text: `${h.EmployeesWithBasic} of ${h.Employees} have a basic salary`,
            done: h.Employees > 0 && h.EmployeesWithBasic === h.Employees,
          },
          {
            title: 'Accounts used by the salary voucher',
            text: `${h.AccountsSet} of ${h.AccountsTotal} chosen`,
            done: h.AccountsSet === h.AccountsTotal,
          },
          {
            title: 'Who can do what',
            text: `${h.UsersWithRole} of ${h.Users} HR users have a role`,
            done: h.UsersWithRole > 0,
          },
        ];
      },
      error: () => (this.failed = true),
    });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  get stepsLeft(): number {
    return this.steps.filter((s) => !s.done).length;
  }
}
