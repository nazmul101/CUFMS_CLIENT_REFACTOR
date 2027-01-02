import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { HrSalaryResult, taka } from '../../hr.models';

/** A calculated salary, line by line: used by Try the rules and the employee's Salary tab. */
@Component({
  selector: 'app-hr-salary-result',
  template: `
    <dl class="hr-pay">
      <div><dt>Basic salary</dt><dd>{{ taka(result.Basic) }}</dd></div>
      @for (l of result.Allowances; track l.ItemNo) { <div><dt>{{ l.Name }}</dt><dd>{{ taka(l.Amount) }}</dd></div> }
      <div class="hr-pay__sum"><dt>Gross</dt><dd data-sum="gross">{{ taka(result.Gross) }}</dd></div>
      @for (l of result.Deductions; track l.ItemNo) { <div><dt>{{ l.Name }}</dt><dd>- {{ taka(l.Amount) }}</dd></div> }
      <div class="hr-pay__sum"><dt>Net salary</dt><dd data-sum="net" [class.hr-bad]="result.Net < 0">{{ taka(result.Net) }}</dd></div>
      @if (result.OfficePf) { <div class="hr-pay__more"><dt>Office part of the provident fund, paid on top</dt><dd>{{ taka(result.OfficePf) }}</dd></div> }
    </dl>
  `,
  styleUrls: ['../_hr.css'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class HrSalaryResultComponent {
  @Input({ required: true }) result!: HrSalaryResult;
  readonly taka = taka;
}
