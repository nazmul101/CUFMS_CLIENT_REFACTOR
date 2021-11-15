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
import { UserModuleControlComponent } from './user-module-control/user-module-control.component';
import { GenerateUserMenuAccessibilityComponent } from './generate-user-menu-accessibility/generate-user-menu-accessibility.component';
import { InitializeUserIdComponent } from './initialize-user-id/initialize-user-id.component';
import { ResetUserPasswardComponent } from './reset-user-passward/reset-user-passward.component';
import { UserTransactionLimitAccessibilityComponent } from './user-transaction-limit-accessibility/user-transaction-limit-accessibility.component';
import { AccountTypeMaintenanceComponent } from './account-type-maintenance/account-type-maintenance.component';
import { EditUserIdComponent } from './edit-user-id/edit-user-id.component';
import { ParameterMaintenanceGLComponent } from './parameter-maintenance-gl/parameter-maintenance-gl.component';
import { ServiceTypeCodeMaintenanceComponent } from './service-type-code-maintenance/service-type-code-maintenance.component';
import { ParameterMaintenanceSysComponent } from './parameter-maintenance-sys/parameter-maintenance-sys.component';
import { ParameterMaintenanceGledgerComponent } from './parameter-maintenance-gledger/parameter-maintenance-gledger.component';
import { ParameterMaintenanceEmailComponent } from './parameter-maintenance-email/parameter-maintenance-email.component';
import { RecordsControlMaintenanceComponent } from './records-control-maintenance/records-control-maintenance.component';
import { FieldsSetupMaintenanceComponent } from './fields-setup-maintenance/fields-setup-maintenance.component';
import { AccountOpenControlMaintenanceComponent } from './account-open-control-maintenance/account-open-control-maintenance.component';
import { ParameterControlMaintenanceComponent } from './parameter-control-maintenance/parameter-control-maintenance.component';
import { TransactionCodeMaintenanceComponent } from './transaction-code-maintenance/transaction-code-maintenance.component';
import { ParameterMaintenanceCustomerServiceComponent } from './parameter-maintenance-customer-service/parameter-maintenance-customer-service.component'
import { ParameterMaintenanceLoanSuretyComponent } from './parameter-maintenance-loan-surety/parameter-maintenance-loan-surety.component';
import { ParameterMaintenanceMutualAidServiceComponent } from './parameter-maintenance-mutual-aid-service/parameter-maintenance-mutual-aid-service.component';
import { ParameterMaintenanceSmsControlComponent } from './parameter-maintenance-sms-control/parameter-maintenance-sms-control.component';
import { ParameterMaintenanceInterestCalculationComponent } from './parameter-maintenance-interest-calculation/parameter-maintenance-interest-calculation.component';
import { ParameterMaintenanceDividendCalculationComponent } from './parameter-maintenance-dividend-calculation/parameter-maintenance-dividend-calculation.component';
import { ParameterMaintenanceRebateCalculationComponent } from './parameter-maintenance-rebate-calculation/parameter-maintenance-rebate-calculation.component';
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
  {
    path: 'service-type-code-maintenance',
    component: ServiceTypeCodeMaintenanceComponent,
  },
  { path: 'add-new-user', component: AddNewUserComponent },
  { path: 'edit-user-id', component: EditUserIdComponent },
  { path: 'user-module-control', component: UserModuleControlComponent },
  {
    path: 'generate-user-menu-accessibility',
    component: GenerateUserMenuAccessibilityComponent,
  },
  { path: 'initialize-user-id', component: InitializeUserIdComponent },
  { path: 'reset-user-passward', component: ResetUserPasswardComponent },
  { path: 'reset-user-passward', component: ResetUserPasswardComponent },
  {
    path: 'user-transaction-limit-accessibility',
    component: UserTransactionLimitAccessibilityComponent,
  },
  {
    path: 'account-type-maintenance',
    component: AccountTypeMaintenanceComponent,
  },
  {
    path: 'parameter-maintenance---general',
    component: ParameterMaintenanceGLComponent,
  },
  {
    path: 'parameter-maintenance---system',
    component: ParameterMaintenanceSysComponent,
  },
  {
    path: 'parameter-maintenance---general-ledger',
    component: ParameterMaintenanceGledgerComponent,
  },
  {
    path: 'parameter-maintenance---email-control',
    component: ParameterMaintenanceEmailComponent,
  },
  {
    path: 'account-open-control-maintenance',
    component: AccountOpenControlMaintenanceComponent,
  },
  {
    path: 'parameter-control-maintenance',
    component: ParameterControlMaintenanceComponent,
  },
  {
    path: 'records-control-maintenance',
    component: RecordsControlMaintenanceComponent,
  },
  {
    path: 'fields-setup-maintenance',
    component: FieldsSetupMaintenanceComponent,
  },
  {
    path: 'transaction-code-maintenance',
    component: TransactionCodeMaintenanceComponent,
  },
  {
    path:'parameter-maintenance---customer-service',
    component: ParameterMaintenanceCustomerServiceComponent,
  },
  {
    path:'parameter-maintenance---loan-surety',
    component: ParameterMaintenanceLoanSuretyComponent,
  },
  {
    path:'parameter-maintenance---mutual-aid-service',
    component: ParameterMaintenanceMutualAidServiceComponent,
  },
  {
    path:'parameter-maintenance---sms-control',
    component: ParameterMaintenanceSmsControlComponent,
  },
  {
    path:'parameter-maintenance---interest-cal.',
    component:ParameterMaintenanceInterestCalculationComponent,
  },
  {
    path:'parameter-maintenance---dividend-cal.',
    component:ParameterMaintenanceDividendCalculationComponent,
  },
  {
    path:'parameter-maintenance---rebate-cal.',
    component:ParameterMaintenanceRebateCalculationComponent,
  },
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
  UserModuleControlComponent,
  GenerateUserMenuAccessibilityComponent,
  InitializeUserIdComponent,
  ResetUserPasswardComponent,
  UserTransactionLimitAccessibilityComponent,
  ParameterMaintenanceGLComponent,
  ParameterMaintenanceSysComponent,
  ParameterMaintenanceGledgerComponent,
  ParameterMaintenanceEmailComponent,
  FieldsSetupMaintenanceComponent,
  TransactionCodeMaintenanceComponent,
];
