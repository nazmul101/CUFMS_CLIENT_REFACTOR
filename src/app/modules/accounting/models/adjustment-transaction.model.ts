import { IdDescription } from "src/app/interfaces/id-description";


export class AdjustmentInputHelp{
    AccountTypeList: IdDescription[];
    TransactionTypeList: IdDescription[];
    BankList:IdDescription[];
    Transactions: IAdjustmentTransactionModel[];
}


export interface AdjustmentAccountViewModel{
    Success?:boolean
    Message?:string
    AccTypeCode?:number
    AccProductGLCode?:number
    AccTypeClass?:number
    AccountDetails?:IAdjustmentAccountDetails
}


export class AdjustmentDataModel{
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
    Transactions?: IAdjustmentTransactionModel[]
}

export interface AdjustmentCreateModel{
    AccountTypeCode?:string
    AccountTypeId?:number
    AccountNo?:string
    OldAccountNo?:string
    ManualAccountNo?:string
    MemberNo?:string
    VoucherNo?:string
    BankChequeNo?:string
    BankCode?:number
    TransactionTypeCode?:number
    TotalAmount?:number
    MemType?:number
    AccTypeClass?:number
    AccProductGLCode?:number
    Transactions: IAdjustmentTransactionModel[],
    AccountDetails?:IAdjustmentAccountDetails
}


export interface IAdjustmentTransactionModel{
    Id?:number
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


export interface TransResponseModel{
    Success?:boolean
    Message?:string
    Transactions?:IAdjustmentTransactionModel[]
}

export interface IAdjustmentAccountDetails{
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
    OpenDate?:string;
    Period?:string;
    MatruityDate?:string;
    CertNo?:string;
    

    AccOrgAmt?:string
    
    AccRenwlDate?:string

    SancAmount?:string
    SancDate?:string
    DisbursementAmount?:string
    DisbursementDate?:string
    AccLoanExpiryDate?:string
    IntRate?:string
    NoInstl?:string
    InstlAmt?:string
    AccLoanAppNo?:string
    AccLoanAppDate?:string

    CorrAccountNo?:string
    CorrAccountBalance?:string
    CorrAccountHoldBalanceDr?:string
    CorrAccountHoldBalanceCr?:string
    CorrAccountLienAmount?:string

}

