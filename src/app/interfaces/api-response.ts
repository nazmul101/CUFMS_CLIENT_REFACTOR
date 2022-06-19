
export interface ApiResponse{
    Success:boolean;
    Message:string;
    VoucherNo:string;
}

export interface MemberCreateResponse{
    Success:boolean;
    Message:string;
    LastApplicationNo:number;
    NewAccNo:string;
}