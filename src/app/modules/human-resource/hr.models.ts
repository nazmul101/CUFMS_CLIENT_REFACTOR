/** HumanResource/Home and HumanResource/Setup (docs/api/hr-setup.md in CUFMS_CORE_REFACTOR). */
export interface HrHome {
  Employees: number;
  AccountsSet: number;
  AccountsTotal: number;
  RulesSaved: boolean;
  Users: number;
  UsersWithRole: number;
  RoleNo: number;
  RoleName: string;
  CanOpenSetup: boolean;
  CanOpenEmployees: boolean;
}

export interface HrAccount {
  HeadCode: number;
  HeadName: string;
  Side: 'D' | 'C';
  GlCode: number | null;
  GlName: string | null;
  GlValid: boolean;
}

export interface HrRules {
  SalaryMonthDays: number | null;
  AbsentOn: 'G' | 'B';
  PfPercent: number | null;
  RoundTo: number;
  CasualLeaveDays: number | null;
  SickLeaveDays: number | null;
  EarnedLeaveDays: number | null;
  CarryEarnedLeave: boolean;
}

export interface HrUser {
  IdsNo: number;
  IdsName: string;
  RoleNo: number;
}

export interface HrRole {
  RoleNo: number;
  Name: string;
  SeeSalary: boolean;
  PrepareSalary: boolean;
  Approve: boolean;
  PostVoucher: boolean;
}

export interface HrSetup {
  Accounts: HrAccount[];
  Rules: HrRules;
  Users: HrUser[];
  Roles: HrRole[];
  SavedAt: string | null;
}

export interface GlAccountItem {
  GlCode: number;
  GlName: string;
}

/** HumanResource/Employees (docs/api/hr-employees.md). Dates are text, yyyy-MM-dd. */
export interface CodeName {
  Code: number;
  Name: string;
}

export interface HrEmployeeRow {
  EmpCode: number;
  Name: string;
  NameBangla: string | null;
  DepartmentCode: number;
  DepartmentName: string | null;
  DesignationName: string | null;
  ServiceType: number;
  JoinDate: string;
  Status: number;
}

export interface HrEducation {
  Degree: string | null;
  Institute: string | null;
  PassYear: number | null;
  Result: string | null;
}

export interface HrNominee {
  Name: string | null;
  Relation: string | null;
  Mobile: string | null;
  Share: number | null;
}

export interface HrEmployee {
  EmpCode: number | null;
  Version: number;
  Name: string | null;
  NameBangla: string | null;
  FatherName: string | null;
  MotherName: string | null;
  BirthDate: string | null;
  Gender: string | null;
  BloodGroup: string | null;
  NationalId: string | null;
  Mobile: string | null;
  PresentAddress: string | null;
  PermanentAddress: string | null;
  DepartmentCode: number;
  DesignationCode: number;
  ServiceType: number;
  JoinDate: string | null;
  ConfirmDate: string | null;
  ReportsTo: number | null;
  PayBy: number;
  BankName: string | null;
  BankAccount: string | null;
  MemType: number | null;
  MemNo: number | null;
  AccNo: number | null;
  Status: number;
  LeftDate: string | null;
  Education: HrEducation[];
  Nominees: HrNominee[];
  EffectiveDate: string | null;
  Correction: boolean;
  DepartmentName: string | null;
  DesignationName: string | null;
  MemberName: string | null;
  HasPhoto: boolean;
  History: { Title: string; Date: string; Detail: string }[];
}

export interface HrEmployeeLookups {
  Departments: CodeName[];
  Designations: CodeName[];
  ServiceTypes: CodeName[];
  BloodGroups: string[];
  MemberTypes: CodeName[];
  NextCode: number;
  Today: string | null;
}

export interface HrMember {
  MemType: number;
  MemNo: number;
  Name: string;
  Accounts: { AccNo: number; Name: string }[];
}

export interface HrImportResult {
  Success: boolean;
  Message: string;
  Rows: { Line: number; EmpCode: number; Name: string | null; Problem: string | null }[];
}

export interface HrAnswer {
  Success: boolean;
  Message: string;
}
