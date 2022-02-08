
export interface IDayEndProcessUser{

    IdsNo?:string
    IdsName?:string
    IdsLogInFlag?:string
    IdsLogInTable?:string
}

export interface IDayEndProcessInputHelp{
    ProcessDate?:string
    HasLoggedinUsers?:boolean
    EndOfDay?:string
    UserList?:IDayEndProcessUser[]
}