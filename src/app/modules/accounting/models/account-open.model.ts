import { IdDescription } from "src/app/interfaces/id-description";


export class AccountOpenInputHelp{
    OpenDate:string;
    AccountTypeList: IdDescription[];
    WithdrawalAccountTypeList: IdDescription[];
    InterestCalculationTypeList: IdDescription[];
    SmsServiceList: IdDescription[];
    ShareStatusList: IdDescription[];
}

export interface IAccountOpenCreate{
    AccountTypeCode?:string
    AccountTypeId?:number
    MemberNo?:number
    MemberName?:string
    OpenDate?:string
    DepositAmount?:number
    WithdrawalAccountTypeId?:number
    InterestCalculationId?:number
    SpecialInstruction?:string
    CorrAccountNo?:number
    IsAutoTransCorrAccount?:boolean
    OldAccountNo?:string
    SmsService?:number
    ShareStatusId?:number
    FixedDeposit?:number
    Period?:number
    MaturityDate?:string
    InterestBenefits?:number
}

export interface IAccountOpenMemberDetails{
    Success?:boolean
    Message?:string
    MemberName?:string
    MemberNo?:number
    MemType?:number
    MemRegNo?:number
    MemSubRegNo?:number
    MemColCode?:number
}

export interface IAccountOpenViewModel{
    Success?:boolean
    Message?:string
    AccountTypeId?:number
    ShowUpdateButton?:boolean
    ShowNomineeButton?:boolean
    AccTypeMode?:boolean
    AccountClassId?:number
    AccDepRoundingBy?:number
    AccCorrType?:number
    BenefitBy?:number
    BenefitWBy?:number
    MinDepositAmt?:number
    DepositAmount?:number
    AccFlag?:number
    AccessT1?:number
    AccessT2?:number
    AccessT3?:number
    MemberNo?:number
    OpenDate?:string
    ShowMemberNo?:boolean
    ShowOpenDate?:boolean
    ShowShareStatus?:boolean
    ShowDepositAmount?:boolean

}