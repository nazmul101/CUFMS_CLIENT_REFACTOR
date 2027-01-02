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
