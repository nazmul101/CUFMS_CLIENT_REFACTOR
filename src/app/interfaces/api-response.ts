
export interface ApiResponse{
    Success:boolean;
    Message:string;
    VoucherNo:string;
    Validation: boolean;
}

export interface MemberCreateResponse{
    Success:boolean;
    Message:string;
    LastApplicationNo:number;
    NewAccNo:string;
}
