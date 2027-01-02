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
  StructureSaved: boolean;
  EmployeesWithBasic: number;
  CanOpenSalaryStructure: boolean;
  CanOpenMonthlySalary: boolean;
  /** Newest salary sheet, yyyy-MM; null = none, or the user may not see salaries. */
  SheetMonth: string | null;
  SheetStatus: number;
  SheetNet: number;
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
  /** Service type that has the provident fund; 0 = all. */
  PfService: number;
  PfOfficePercent: number | null;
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
  /** Null for a user whose role may not see salaries. */
  Basic: number | null;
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
  SeeSalary: boolean;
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

/** HumanResource/SalaryStructure and HumanResource/Employees/{code}/Salary (docs/api/hr-salary.md). */
export interface HrSalaryItem {
  ItemNo: number;
  Kind: 'A' | 'D';
  Name: string;
  Calc: 'P' | 'F';
  Rate: number | null;
  AppliesTo: number;
  AppliesCode: number | null;
  IsActive: boolean;
}

export interface HrPayScale {
  ScaleNo: number;
  Name: string;
  StartBasic: number | null;
  Increment: number | null;
  Steps: number | null;
  Increment2: number | null;
  Steps2: number | null;
  IsActive: boolean;
}

export interface HrSalaryStructure {
  Version: number;
  Items: HrSalaryItem[];
  Scales: HrPayScale[];
  Rules: HrRules;
  Designations: CodeName[];
  ServiceTypes: CodeName[];
  CanEdit: boolean;
}

export interface HrSalaryLine {
  ItemNo: number;
  Name: string;
  Amount: number;
}

export interface HrSalaryResult {
  Basic: number;
  Allowances: HrSalaryLine[];
  Gross: number;
  Deductions: HrSalaryLine[];
  Net: number;
  OfficePf: number;
}

export interface HrSalaryAnswer extends HrAnswer {
  Result: HrSalaryResult | null;
}

export interface HrBasic {
  FromDate: string | null;
  Basic: number | null;
  ScaleNo: number | null;
  Step: number | null;
}

/** ItemNo 0 = provident fund. Rate null = the employee does not get it. */
export interface HrSalaryException {
  ItemNo: number;
  Rate: number | null;
}

export interface HrEmployeeSalary {
  Version: number;
  History: HrBasic[];
  Current: HrBasic | null;
  Exceptions: HrSalaryException[];
  Items: HrSalaryItem[];
  Scales: HrPayScale[];
  Rules: HrRules;
  Result: HrSalaryResult | null;
  CanEdit: boolean;
}

/** 1,50,000 or 1,50,000.50 */
export function taka(v: number | null | undefined): string {
  return v === null || v === undefined ? '' : v.toLocaleString('en-IN', { minimumFractionDigits: Number.isInteger(v) ? 0 : 2, maximumFractionDigits: 2 });
}

/** The same as HrPayScale.BasicAt in the API. */
export function basicAt(s: HrPayScale, step: number): number {
  const first = Number(s.Steps) || 0;
  const v = (Number(s.StartBasic) || 0) + (Number(s.Increment) || 0) * Math.min(step, first) + (Number(s.Increment2) || 0) * Math.max(0, step - first);
  return Math.round(v * 100) / 100;
}

/** HumanResource/Payroll (docs/api/hr-payroll.md). Status: 0 no sheet, 1 calculated, 2 waiting for approval, 3 approved. */
export interface HrPayrollRow {
  EmpCode: number;
  Name: string;
  DesignationName: string | null;
  FullBasic: number;
  Basic: number;
  PaidDays: number;
  AbsentDays: number | null;
  /** In the order of Columns. */
  Amounts: (number | null)[];
  Gross: number;
  Net: number;
}

export interface HrPayrollStamp {
  Name: string | null;
  At: string;
}

export interface HrPayroll {
  Month: string;
  Months: { Month: string; Status: number }[];
  Status: number;
  Version: number;
  Note: string | null;
  Columns: { ItemNo: number; Kind: 'A' | 'D'; Name: string }[];
  Rows: HrPayrollRow[];
  Total: {
    Employees: number;
    Basic: number;
    AbsentDays: number;
    Amounts: number[];
    Gross: number;
    Net: number;
    OfficePf: number;
    BankEmployees: number;
    Bank: number;
    CashEmployees: number;
    Cash: number;
  };
  Checks: { State: 'ok' | 'look' | 'stop'; Text: string }[];
  Calculated: HrPayrollStamp | null;
  Sent: HrPayrollStamp | null;
  Approved: HrPayrollStamp | null;
  MonthDays: number;
  CanPrepare: boolean;
  CanApprove: boolean;
}

export interface HrPayrollAction {
  Month: string;
  Version: number;
  Absent?: { EmpCode: number; Days: number }[];
  Note?: string;
}

export const SHEET_STATUS = ['Not calculated', 'Calculated', 'Waiting for approval', 'Approved'];

/** 2027-06 -> June 2027 */
export function monthName(month: string): string {
  const [y, m] = month.split('-').map(Number);
  return new Date(y, m - 1, 1).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
}
