import { IdDescription } from "src/app/interfaces/id-description";


export class DepositQueryInputHelp{
    UserCashCode?:string
    AccountTypeList: IdDescription[]
}

export class DepositQueryDataModel{
    Success:false
    Message:string
    MemberNo?:number
    MemType?:number
    MemRegNo?:number
    MemSubRegNo?:number
    PreMobile:string
    MemberName:string
    GLCashCode:string
    TotalDrAmount?:number
    TotalCrAmount?:number
    FuncOpt:string
    AccountTypeId?:number
    VoucherNo?:number
    AccProductGLCode?:number
    AccTypeClass?:number
    AccountNo?:string
    CorrAccountNo?:string
}

export interface DepositQueryCreateModel{
    UserCashCode?:string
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
    Transactions: IDepositQueryTransactionModel[]
}


export interface IDepositQueryTransactionModel{
    Id?:number
    GLAccNo?:number
    GLAccDesc?:string
    Amount?:number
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
