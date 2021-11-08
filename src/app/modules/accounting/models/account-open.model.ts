import { IdDescription } from "src/app/interfaces/id-description";


export class AccountOpenInputHelp{
    AccountTypeList: IdDescription[];
}

export interface IAccountOpenCreate{
    AccountTypeCode?:string
    AccountTypeId?:number
}

export interface IAccountOpenViewModel{
    Success?:boolean
    Message?:string
}