import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { HouseKeepingComponent } from './Home/house-keeping.component';
import { ProfessionalCodeComponent } from './professional-code/professional-code.component';
import { NationalityCodeComponent } from './nationality-code/nationality-code.component';

//components

import { AccountStatusComponent } from './account-status/account-status.component';
import { TransactionTypeComponent } from './transaction-type/transaction-type.component';
import { NatureCodeComponent } from './nature-code/nature-code.component';
import { LoanSecurityCodeComponent } from './loan-security-code/loan-security-code.component';
import { LoanPurposeComponent } from './loan-purpose/loan-purpose.component';
import { TransactionPayTypeComponent } from './transaction-pay-type/transaction-pay-type.component';
import { ParameterSlabReportComponent } from './parameter-slab-report/parameter-slab-report.component';
import { SectionCodeComponent } from './section-code/section-code.component';
import { DepartmentCodeComponent } from './department-code/department-code.component';
import { LoanRejectedNoteComponent } from './loan-rejected-note/loan-rejected-note.component';
import { LoanVerifyNoteComponent } from './loan-verify-note/loan-verify-note.component';
import { LoanApprovedNoteComponent } from './loan-approved-note/loan-approved-note.component';
import { MemberRejectNoteComponent } from './member-reject-note/member-reject-note.component';
import { MemberVerifyNoteComponent } from './member-verify-note/member-verify-note.component';
import { MemberApprovedNoteComponent } from './member-approved-note/member-approved-note.component';
import { AddNewUserComponent } from './add-new-user/add-new-user.component';
import { EditUserIdComponent } from './edit-user-id/edit-user-id.component';

const routes: Routes = [
  { path: '', component: HouseKeepingComponent },
  { path: 'profession-code-maintenance', component: ProfessionalCodeComponent },
  { path: 'nationality-code-maintenance', component: NationalityCodeComponent },
  { path: 'account-status-maintenance', component: AccountStatusComponent },
  { path: 'transaction-type-maintenance', component: TransactionTypeComponent },
  {
    path: 'transaction-pay-type-maintenance',
    component: TransactionPayTypeComponent,
  },
  { path: 'nature-code-maintenance', component: NatureCodeComponent },

  { path: 'parameter-slab-reports', component: ParameterSlabReportComponent },
  {
    path: 'loan-security-code-maintenance',
    component: LoanSecurityCodeComponent,
  },
  { path: 'loan-purpose-code-maintenance', component: LoanPurposeComponent },
  {
    path: 'loan-rejected-note-maintenance',
    component: LoanRejectedNoteComponent,
  },
  { path: 'loan-verify-note-maintenance', component: LoanVerifyNoteComponent },
  {
    path: 'loan-approved-note-maintenance',
    component: LoanApprovedNoteComponent,
  },
  {
    path: 'member-rejected-note-maintenance',
    component: MemberRejectNoteComponent,
  },
  {
    path: 'member-verify-note-maintenance',
    component: MemberVerifyNoteComponent,
  },
  {
    path: 'member-approved-note-maintenance',
    component: MemberApprovedNoteComponent,
  },
  { path: 'section-code-maintenance', component: SectionCodeComponent },
  { path: 'department-code-maintenance', component: DepartmentCodeComponent },
  { path: 'add-new-user', component: AddNewUserComponent },
  { path: 'edit-user-id', component: EditUserIdComponent },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class HouseKeepingRoutingModule {}

export const routingComponents = [
  HouseKeepingComponent,
  ProfessionalCodeComponent,
  NationalityCodeComponent,
  AccountStatusComponent,
  TransactionTypeComponent,
  NatureCodeComponent,
  LoanSecurityCodeComponent,
  LoanPurposeComponent,
  SectionCodeComponent,
  DepartmentCodeComponent,
  LoanRejectedNoteComponent,
  LoanVerifyNoteComponent,
  LoanApprovedNoteComponent,
  MemberRejectNoteComponent,
  MemberVerifyNoteComponent,
  MemberApprovedNoteComponent,
  AddNewUserComponent,
  EditUserIdComponent,
  ParameterSlabReportComponent,
];
