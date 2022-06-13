
export interface ApiResponse{
    Success:boolean;
    Message:string;
}

export interface MemberCreateResponse{
    Success:boolean;
    Message:string;
    LastApplicationNo:number;
    NewAccNo:string;
}