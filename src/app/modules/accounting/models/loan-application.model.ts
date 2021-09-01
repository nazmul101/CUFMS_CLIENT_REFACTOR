import { IdDescription } from "src/app/interfaces/id-description";


export class LoanApplicationInputHelp{
    LastApplicationNo:number=0;
    ApplicationDate:string;
    AccountTypeList: IdDescription[];
    LoanPurposeList: IdDescription[];
    LoanCategoryList:IdDescription[];
    LoanCalculationMethodList:IdDescription[];
}

export interface MemberNameModel{
    Success:boolean;
    MemberNo:number;
    FullName:string;
}

export class LoanApplicationCreateModel{
    ID:number=0;
    MemApplicationNo?:number;
    ApplicationDate:string;
    LoanAccountType?:number;
    LoanAccountTypeCode?:number;
    LoanAccCorrType?:number; //for hidden field on Acc Type change event
    CorrAccountNo:string;
    CorrAccountTitle:string;
    IsAutoTrfCorrAccount:boolean=false;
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

    //below properties for internal calculation purpose
    AccountClassId?:number;
    MemType?:number;
    GraceFlag?:number;
    DepositMode?:number;
}

export class LoanMemberViewModel{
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



export class LoanAccountTypeViewModel{
    Success:boolean;
    Message:string;
    ShowPeriod?:boolean;
    ShowInstallment?:boolean;
    ShowCorrAccNo?:boolean;
    ShowLoanGraceMonth?:boolean;

    AccTypeCode:number;
    AccTypeClass:number;
    AccDepositMode?:number;
    AccDepositModeDesc:string;
    AccTypeGuaranty?:number;
    AccTypeMode?:number;
    AccCorrType?:number;
    InterestRate?:number;
    LoanCalculationMethod?:number;
    ShareGuaranteeMonth?:number;
    ShareGuaranteeNo?:number;
    MinAgeLoanOpen?:number;
    MaxAgeLoanOpen?:number;
    MinAgeLoanGuarantee?:number;
    MaxAgeLoanGuarantee?:number;
    GraceFlag?:number;
    GraceMonth?:number;
    Period?:number;
    PrmLoanGuarantyAmtPerc?:number;
    LoanAppDate:string;
    LoanExpDate:string;
}

export class LoanAmountViewModel{
    Success:boolean;
    Message:string;
    LoanApplicationAmount?:number;
    LoanInterestRate?:number;
    LoanNoInstallment?:number;
    LoanExpDate:string;
    LoanFirstInstallmentdate:string;
    LoanInstallmentAmount?:number;
    LoanLastInstallmentAmount?:number;
    LoanSecondInstallmentDate:string;
}