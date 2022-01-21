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
    UserCashCode:string

    GroupAccounts:IDepositQueryTransactionModel[]
    Transactions?:IDepositQueryTransactionModel[]
    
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
    MemType?:number
    AccTypeClass?:number
    AccProductGLCode?:number
    Transactions: IDepositQueryTransactionModel[]
}


export interface IDepositQueryTransactionModel{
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
