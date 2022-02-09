
export interface IDayEndProcessUser{

    IdsNo?:string
    IdsName?:string
    IdsLogInFlag?:string
    IdsLogInTable?:string
}

export class IDayEndProcessInputHelp{
    ProcessDate?:string
    HasLoggedinUsers?:boolean
    EndOfDay?:string
    UserList?:IDayEndProcessUser[]
}