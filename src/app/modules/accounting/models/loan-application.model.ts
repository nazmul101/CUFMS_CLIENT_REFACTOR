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
    LoanMemberNo?:number;
    LoanApplicationAmount?:number;
    LoanInterestRate?:number;
    LoanCategory?:number;
    LoanExpDate?:Date;
    LoanPurpose?:number;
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