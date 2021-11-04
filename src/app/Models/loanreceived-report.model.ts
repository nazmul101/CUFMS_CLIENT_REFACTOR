import { IdDescription } from '../interfaces/id-description';

export class LoanReceivedReportInputHelp {
  AccountTypeList: IdDescription[];

  CollectorList: IdDescription[];
  GroupList: IdDescription[];
  ApplicationDate: string;

  emIntAccountTypeList: IdDescription[];

  pmSlabAccountTypeList: IdDescription[];

  cashDisbAccountTypeList: IdDescription[];

  cashDisbTellerList: IdDescription[];

  frmDateMemStat: string;

  grpSummaryAccountTypeList: IdDescription[];

  accTransferAccountTypeList: IdDescription[];
}

export class EstIntDetailsReportAccNoDetails {
  AccountNoList: IdDescription[];
}
