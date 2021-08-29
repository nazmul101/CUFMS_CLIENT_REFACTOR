export interface ProfessionalCode {
  ProfessionCode: Number;
  ProfessionDescription: String;
}

export interface NationalityCode {
  NationalityCode: Number;
  NationalityDescription: String;
}

export interface AccountStatusCode {
  AccStatusCode: Number;
  AccStatusDescription: String;
}

export interface TransactionType {
  TrnTypeCode: Number;
  TrnTypeDescription: String;
}
export interface TransactionCode {
  TrnCode: Number;
  TrnDescription: String;
  AccType: Number;
  AccTypeMode: Number;
  PayType: Number;
}

export interface AccType {
  AccTypeCode: Number;
  AccTypeMode: Number;
}

export interface NatureCode {
  NatureCode: Number;
  NatureDescription: String;
}

export interface LoanSecurityCode {
  LSecurityCode: Number;
  LSecurityDescription: String;
}
export interface LoanPurposeCode {
  LPurposeCode: Number;
  LPurposeDescription: String;
}
export interface LoanRejectedCode {
  LRejectCode: Number;
  LRejectDescription: String;
}
export interface LoanApproveCode {
  LApproveCode: Number;
  LApproveDescription: String;
}

export interface LoanVerifyCode {
  LVerifyCode: Number;
  LVerifyDescription: String;
}

export interface MemberRejectedCode {
  MRejectCode: Number;
  MRejectDescription: String;
}

export interface MemberVerifyCode {
  MVerifyCode: Number;
  MVerifyDescription: String;
}

export interface MemberApprovedCode {
  MApproveCode: Number;
  MApproveDescription: String;
}

export interface SectionCode {
  SectionCode: Number;
  SectionName: String;
}

export interface DepartmentCode {
  DepartmentCode: Number;
  DepartmentName: String;
}

export interface ModuleListByUser {
  Id: Number;
  UserId: Number;
  ModuleNo: Number;
  ModuleName: String;
}

export interface Module {
  Id: Number;
  Description: String;
}

export interface UserTransactionLimit {
  IdsNo: Number;
}

export interface FieldsSetupCode {
  Flag: Number;
  Code: Number;
  Description: String;
}

export interface FieldsSetupCode2 {
  Id: Number;
  Description: String;
}

export interface FieldsSetupDetailsCode {
  Flag: Number;
  Code: Number;
  Description: String;
}

export interface AccountTypeClassModel{
  Id: Number;
  Description: String;
}

export interface TransactionPayTypeMaintenanceModel{
  AccTypeClass: Number;
  PayTypeCode: Number;
  PayTypeDescription: String;
  PayMode: Number;
}
