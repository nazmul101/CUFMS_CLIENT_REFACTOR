import { IdDescription } from "src/app/interfaces/id-description";



export class CashDepositViewModel{
    Success:false;
    Message:string;
    MemberNo?:number;
    MemType?:number;
    MemRegNo?:number;
    MemSubRegNo?:number;
    PreMobile:string;
    MemberName:string;

    
    FuncOpt:string;
    AccountTypeId?:number;
    VoucherNo?:number;
    AccountGroupList: MemberGroupAccount []
}

export class MemberGroupAccount{
    AccType?:string;
    TrnCodeDesc?:string;
    AccNo?:string;
    AccOldNumber?:string;
    AccPrevNumber?:string;
    TrnCode?:string;
    AccBalance?:number;
    Amount?:number;

}

export class CashDepositInputHelp{
    UserCashCode:string;
    AccountTypeList: IdDescription[];
    DepositTransactions: ICashDepositTransactionModel[];
}

export interface ICashDepositTransactionModel{
    Id:number;
    GLAccNo?:number;
    GLAccDesc?:string;
    TrnAmount?:number;
    AccType?:number;
    AccNo?:number;
    AccBalance?:number;
    MarkRecord?:number;
    PayTypeCode?:number;
    LoanPrincFlag?:number;
}


export interface ICashDepositAccountDetails{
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

