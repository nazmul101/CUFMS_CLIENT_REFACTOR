import { IdDescription } from "src/app/interfaces/id-description";


export class CashDepositedAccountModel{
    GLCode:string;
    AccountDescription:string;
    Amount?:number=0;
    AccountType:string;
    AccountNo:string;
    AccountBalance?:number=0;
}

export class CashDepositViewModel{
    UserCashCode:string;
    FuncOpt:string;
    AccountTypeId?:number;
    MemberNo?:number;
    VoucherNo?:number;
    CashDepositDetails: ICashDepositDetails;
}

export class CashDepositInputHelpViewModel extends CashDepositViewModel{
    AccountTypeList: IdDescription[];
}


export interface ICashDepositDetails{
    Success:boolean;
    Message?:string;
    MemberNo?:number;
    MemType?:number;
    BranchNo?:number;
    MemRegNo?:number;
    MemSubRegNo?:number;
    PreMobile?:string;
    MemberName?:string;
    AccountNo?:string;

    CtrlAccType?:number;
    AccStatus?:string;
    AccAtyClass?:string;
    OldAccountNo?:string;
    LadgerBalance?:string;
    HoldBalanceDr?:string;
    HoldBalanceCr?:string;
    Balance?:string;
    LienAmt?:string;
    SancAmount?:string;
    AvailLimit?:string;
    DisbAmt?:string;
    IntRate?:string;
    InstlAmt?:string;
    NoInstl?:string;
    CertNo?:string;
    DepositAmount?:string;
    TotalDeposit?:string;
    Period?:string;
    AccEffectDate?:string;
    OpenDate?:string;
    LastTrnDate?:string;
    LastIntDate?:string;

    MatruityDate?:string;
    AccLoanExpiryDate?:string;

    AccDepRoundingBy?:number;
    AccDepositMode?:number;
    AccDivident?:number;

    OrgTrnCode?:string;
    RoundFlag?:number;
    MinDepositAmt?:number;
    CalculationPeriod?:number;
    MandatoryDepFlag?:number;
    SpInstruction?:string;
}

