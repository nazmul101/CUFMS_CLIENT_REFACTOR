import { IdDescription } from "src/app/interfaces/id-description";


export class LoanApplicationInputHelp{
    LastApplicationNo:number=0;
    ApplicationDate:string;
    AccountTypeList: IdDescription[];
    LoanPurposeList: IdDescription[];
    LoanCategoryList:IdDescription[];
    LoanCalculationMethodList:IdDescription[];
}

export class LoanApplicationModel{
    ID:number=0;
    MemApplicationNo?:number;
    ApplicationDate:string;
    LoanAccountType?:number;
    LoanAccountTypeCode?:number;
    LoanAccCorrType?:number; //for hidden field on Acc Type change event
    CorrAccountNo:string;
    CorrAccountTitle:string;
    LoanMemberNo?:number;
    LoanMemberName:string;
    LoanApplicationAmount?:number;
    LoanInterestRate?:number;
    LoanCategoryCode?:number;
    LoanCategory?:number;
    LoanExpDate?:Date;
    LoanPurpose?:number;
    LoanInterestCalMethodCode?:number;
    LoanInterestCalMethod?:number;
    LoanSuretyMemNo?:number;
    AccPeriod?:number;
    StepsOfLoan?:number;
    LoanPerformance?:string;
    TotalDepAmount?:number;

    LoanNoInstallment?:number;
    LoanInstallmentAmount?:number;
    LoanLastInstallmentAmount?:number;
    LoanFirstInstallmentdate?:Date;
    LoanGracePeriod?:number;
    
}

export interface LoanMemberViewModel{
    Success:boolean;
    Message:string;
    MemType?:number;
    MemberNo:string;
    MemberName:string;
    MemberAge?:number;
    MinAgeLoanOpen:string;
    MaxAgeLoanOpen:string;
    AccFlag:string;
    AccessT1:string;
    AccessT2:string;
    AccessT3:string;
    ShowCorrAccNo:boolean;
    CorrAccountNo:string;
    CorrAccountTitle:string;
    StepNoLoan?:number;
    IsLoanDefaulter:boolean;
    PrevLoanRecord:string;
    TotalDeposit?:number;
}