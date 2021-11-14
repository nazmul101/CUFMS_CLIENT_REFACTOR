import { IdDescription } from "src/app/interfaces/id-description";



export class FixedDepositDataModel{
    Success:false
    Message:string
    MemberNo?:number
    MemType?:number
    MemRegNo?:number
    MemSubRegNo?:number
    PreMobile:string
    MemberName:string
    GLCashCode:string
    TotalAmount?:number
    FuncOpt:string
    AccountTypeId?:number
    VoucherNo?:number
    AccProductGLCode?:number
    AccTypeClass?:number
    AccountNo?:string
    CorrAccountNo?:string
    DepositTransactions: IFixedDepositTransactionModel[]
    AccountDetails?:IFixedDepositAccountDetails
}

export interface FixedDepositCreateModel{
    AccountTypeCode?:string
    AccountTypeId?:number
    AccountNo?:string
    MemberNo?:string
    VoucherNo?:string
    TotalAmount?:number
    MemType?:number
    AccProductGLCode?:number
    AccTypeClass?:number
    TransactionTypeCode:number
    DepositedAccountList: IFixedDepositTransactionModel[],
    AccountDetails?:IFixedDepositAccountDetails
}


export class FixedDepositInputHelp{
    AccountTypeList: IdDescription[];
    TransactionTypeList: IdDescription[];
    DepositTransactions: IFixedDepositTransactionModel[];
}

export interface IFixedDepositTransactionModel{
    Id:number
    GLAccNo?:number
    GLAccDesc?:string
    TrnAmount?:number
    AccType?:number
    AccNo?:number
    AccBalance?:number
    MarkRecord?:number
    PayTypeCode?:number
    PayTypeDes?:string
    LoanPrincFlag?:number
    AccOldNumber?:string
    AccPrevNumber?:string
    Selected?:boolean
}

export interface FixedDepositAccountViewModel{
    Success?:boolean
    Message?:string
    AccTypeCode?:number
    AccProductGLCode?:number
    AccTypeClass?:number
    AccountDetails?:IFixedDepositAccountDetails
}

export interface FixedDepositResponseModel{
    Success?:boolean
    Message?:string
    DepositTransactions: IFixedDepositTransactionModel[]
}

export interface FixedDepositAccountViewModel{
    Success?:boolean
    Message?:string
    AccTypeCode?:number
    AccProductGLCode?:number
    AccTypeClass?:number
    AccountDetails?:IFixedDepositAccountDetails
}

export interface IFixedDepositAccountDetails{
    Success?:boolean;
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

    CorrAccountNo?:string
    CorrAccountBalance?:string
    CorrAccountHoldBalanceDr?:string
    CorrAccountHoldBalanceCr?:string
    CorrAccountLienAmount?:string

}

