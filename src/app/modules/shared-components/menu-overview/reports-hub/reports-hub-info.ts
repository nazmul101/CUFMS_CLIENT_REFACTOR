/**
 * Presentation data of the Reports hub (design boards ReportsHub and AccReportsHub).
 * Names, order and routes of the reports always come from the user's menu; nothing here adds,
 * hides or renames a report.
 */

/** Level-1 groups of the Accounts Service menu that open the Reports hub, and their layout. */
export const REPORT_HUBS: Record<string, 'sections' | 'cards'> = {
  // many groups: group list on the left, one section per group with the reports in columns
  'cs-reports': 'sections',
  // three small groups: one card per group, side by side
  'accounting-reports': 'cards',
};

/** What kind of page a report opens (the icon next to its name; legend on the page). */
export type ReportKind = 'filter' | 'member' | 'screen' | 'options';

export const REPORT_KINDS: { kind: ReportKind; label: string }[] = [
  { kind: 'filter', label: 'Filter list' },
  { kind: 'member', label: 'Member / account' },
  { kind: 'screen', label: 'On-screen + print' },
  { kind: 'options', label: 'Date / options' },
];

/** Kind per report menu name, as drawn in the approved design. Names not listed get a plain report icon. */
export const REPORT_KIND_BY_NAME: Record<string, ReportKind> = {
  // CS Reports
  'CS Transaction List': 'filter',
  'CS Voucher Wise Transaction List': 'filter',
  'Daily Transaction Summary Report': 'options',
  'Cash Collection Report': 'filter',
  'Cash Collection Report By A/C Type': 'filter',
  'Cash Disbursement/Payment Report': 'filter',
  'Daily Transaction Voucher Report': 'options',
  'Voucher Search Report': 'options',
  'Account Statement': 'member',
  'Group Summary Statement': 'options',
  'Member Statement': 'member',
  'Member Personnal Ledger Detail': 'member',
  'Personnal Ledger': 'member',
  'Mutual Aid Service Report': 'options',
  'Account Transfer Report': 'options',
  'Ledger Balance Report': 'filter',
  'Detail List Report': 'filter',
  'Provision Balance Report': 'options',
  'Ledger Balance Report By Ctrl': 'filter',
  'Inoperative/Operative Account Report': 'filter',
  'Deposit Defaulter Report': 'screen',
  'Deposit Maturity Report': 'options',
  'Estimated Maturity Int. Report': 'filter',
  'Loan Application Report2': 'filter',
  'Loan Approved & Rejected Report': 'filter',
  'Guarantor Surity Report': 'options',
  'Loan Disbursement Report': 'filter',
  'Loan Recovery Report': 'filter',
  'Loan Defaulter Report': 'screen',
  'Loan Expiry Report': 'options',
  'Loan Time Allotment Report': 'options',
  'Loan Information Report': 'options',
  'Loan Receivable Amount Report': 'filter',
  'Member Loan Performance Report': 'options',
  'Loan Disb.& Recovery Analysis Report': 'options',
  'Loan Risky/Non Risky Balance Report': 'filter',
  'Cheque Book Register': 'filter',
  'Member Register Report': 'filter',
  'Member Register Report By Account': 'filter',
  'Member Admission Form': 'options',
  'Member Relation Information': 'options',
  'Account Open & Close Register': 'filter',
  'Generate New Member Number List': 'options',
  'Blank Collection Sheet': 'options',
  'Voter ID List': 'options',
  'Identity Card List': 'options',
  'Member Image Information Report': 'filter',
  'Member Wise Nominee Information Report': 'options',
  'Standerd Account Int Report': 'member',
  'Strength Analysis Report': 'options',
  'Monthly Monitoring Report': 'member',
  'Prevoius Transaction Transfer Reports': 'options',
  'Audit Reports': 'filter',
  // Accounting Reports
  'Journal Reports': 'filter',
  'Cash Book Report': 'options',
  'Daily Transaction Voucher Report2': 'options',
  'Account Statement Reports': 'options',
  'Final Accounts Reports': 'screen',
  'Received & Payment Reports': 'options',
  'Received & Payment Register By ID.': 'filter',
  'Budget Reports': 'options',
  'Chart Of Account Report': 'filter',
};
