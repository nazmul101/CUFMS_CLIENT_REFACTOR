import { IdDescription } from "src/app/interfaces/id-description";


export class WithdrawalViewModel{
    ShowGLBankCode:boolean;
    ShowChqNo:boolean;
    ShowLoanDefaulter:boolean;
    ShowVoucherNo:boolean;
    ShowDivUpdateMSG:boolean;
    ShowDivChqBookMSG:boolean;
    IsLockAllButton:boolean;
    ShowOldAccount:boolean;
    PrmUnitFlag:string;
    PrmAutoVchFlag:string;
    CSVPrintflag:string;
    ProcessDate:string;
    FuncOpt:string;
    EndFlag:string;
    TrnMode:string;
    WriteFlag:string;
    AcceptFlag:string;
    VPrintFOptFlag:string;
    OldAccNo:string;
    PrmCSAutoVchCtrl:string;
    ProgFlag:string;
    Help1Flag:string;
    StepsFlag:string;
    AccountTypeId?:number;
    MemberNo?:number;

    AccountDetails: IAccountDetails;
}

export class WithdrawalInputHelpViewModel extends WithdrawalViewModel{
    AccountTypeList: IdDescription[];
    TransactionTypeList:IdDescription[];
}


export interface IAccountDetails{
    Success:boolean;
    Message?:string;
    MemberNo?:number;
    MemType?:number;
    BranchNo?:number;
    MemRegNo?:number;
    MemSubRegNo?:number;
    PreMobile?:string;
    MemberName?:string;
    ShowDepositTransactionPanel?:boolean;
    ShowGroupAccInfo?:boolean;
    AccountNo?:string;
    GroupAccountList?:WithdrawGroupAccountModel []
}

export interface WithdrawGroupAccountModel{
    AccType?:number;
    TrnCodeDesc:string;
    AccNo:string;
    AccOldNumber:string;
    AccPrevNumber:string;
    TrnCode:string;
}