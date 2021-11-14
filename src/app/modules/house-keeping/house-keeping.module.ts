import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedComponentsModule } from '../shared-components/shared-components.module';

import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import {
  HouseKeepingRoutingModule,
  routingComponents,
} from './house-keeping-routing.module';
import { ProfessionalCodeComponent } from './professional-code/professional-code.component';
import { NationalityCodeComponent } from './nationality-code/nationality-code.component';
import { AccountStatusComponent } from './account-status/account-status.component';
import { TransactionTypeComponent } from './transaction-type/transaction-type.component';
import { NatureCodeComponent } from './nature-code/nature-code.component';
import { LoanSecurityCodeComponent } from './loan-security-code/loan-security-code.component';
import { LoanPurposeComponent } from './loan-purpose/loan-purpose.component';
import { TransactionPayTypeComponent } from './transaction-pay-type/transaction-pay-type.component';
import { SectionCodeComponent } from './section-code/section-code.component';
import { DepartmentCodeComponent } from './department-code/department-code.component';
import { LoanRejectedNoteComponent } from './loan-rejected-note/loan-rejected-note.component';
import { LoanVerifyNoteComponent } from './loan-verify-note/loan-verify-note.component';
import { LoanApprovedNoteComponent } from './loan-approved-note/loan-approved-note.component';
import { MemberRejectNoteComponent } from './member-reject-note/member-reject-note.component';
import { MemberVerifyNoteComponent } from './member-verify-note/member-verify-note.component';
import { MemberApprovedNoteComponent } from './member-approved-note/member-approved-note.component';
import { AddNewUserComponent } from './add-new-user/add-new-user.component';
import { ParameterSlabReportComponent } from './parameter-slab-report/parameter-slab-report.component';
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
import { FieldsSetupMaintenanceComponent } from './fields-setup-maintenance/fields-setup-maintenance.component';
import { RecordsControlMaintenanceComponent } from './records-control-maintenance/records-control-maintenance.component';
import { AccountOpenControlMaintenanceComponent } from './account-open-control-maintenance/account-open-control-maintenance.component';
import { TransactionCodeMaintenanceComponent } from './transaction-code-maintenance/transaction-code-maintenance.component';
import { ParameterControlMaintenanceComponent } from './parameter-control-maintenance/parameter-control-maintenance.component';
import { ParameterMaintenanceCustomerServiceComponent } from './parameter-maintenance-customer-service/parameter-maintenance-customer-service.component';
import { BsDatepickerModule } from 'ngx-bootstrap/datepicker';
import { SlabMaintainLoanComponent } from './slab-maintain/slab-maintain-loan/slab-maintain-loan.component';
import { SlabMaintainDepositAndSchemeComponent } from './slab-maintain/slab-maintain-deposit-and-scheme/slab-maintain-deposit-and-scheme.component';
import { ParameterMaintenanceLoanSuretyComponent } from './parameter-maintenance-loan-surety/parameter-maintenance-loan-surety.component';
import { ParameterMaintenanceMutualAidServiceComponent } from './parameter-maintenance-mutual-aid-service/parameter-maintenance-mutual-aid-service.component';
import { ParameterMaintenanceSmsControlComponent } from './parameter-maintenance-sms-control/parameter-maintenance-sms-control.component';
import { ParameterMaintenanceInterestCalculationComponent } from './parameter-maintenance-interest-calculation/parameter-maintenance-interest-calculation.component';
import { ParameterMaintenanceDividendCalculationComponent } from './parameter-maintenance-dividend-calculation/parameter-maintenance-dividend-calculation.component';
import { ParameterMaintenanceRebateCalculationComponent } from './parameter-maintenance-rebate-calculation/parameter-maintenance-rebate-calculation.component';

@NgModule({
  declarations: [
    routingComponents,
    ProfessionalCodeComponent,
    NationalityCodeComponent,
    AccountStatusComponent,
    TransactionTypeComponent,
    NatureCodeComponent,
    LoanSecurityCodeComponent,
    LoanPurposeComponent,
    TransactionPayTypeComponent,
    SectionCodeComponent,
    DepartmentCodeComponent,
    LoanRejectedNoteComponent,
    LoanVerifyNoteComponent,
    LoanApprovedNoteComponent,
    MemberRejectNoteComponent,
    MemberVerifyNoteComponent,
    MemberApprovedNoteComponent,
    AddNewUserComponent,
    ParameterSlabReportComponent,
    GenerateUserMenuAccessibilityComponent,
    InitializeUserIdComponent,
    ResetUserPasswardComponent,
    UserTransactionLimitAccessibilityComponent,
    AccountTypeMaintenanceComponent,
    EditUserIdComponent,
    ParameterMaintenanceGLComponent,
    ServiceTypeCodeMaintenanceComponent,
    ParameterMaintenanceSysComponent,
    ParameterMaintenanceGledgerComponent,
    ParameterMaintenanceEmailComponent,
    RecordsControlMaintenanceComponent,
    FieldsSetupMaintenanceComponent,
    AccountOpenControlMaintenanceComponent,
    ParameterControlMaintenanceComponent,
    TransactionCodeMaintenanceComponent,
    ParameterMaintenanceCustomerServiceComponent,
    SlabMaintainLoanComponent,
    SlabMaintainDepositAndSchemeComponent,
    ParameterMaintenanceLoanSuretyComponent,
    ParameterMaintenanceMutualAidServiceComponent,
    ParameterMaintenanceSmsControlComponent,
    ParameterMaintenanceInterestCalculationComponent,
    ParameterMaintenanceDividendCalculationComponent,
    ParameterMaintenanceRebateCalculationComponent,
  ],
  imports: [
    CommonModule,
    HouseKeepingRoutingModule,
    FormsModule,
    ReactiveFormsModule,
    SharedComponentsModule,
    BsDatepickerModule.forRoot(),
  ],
})
export class HouseKeepingModule {}
