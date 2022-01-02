export class EditLoanAccLoadModel{
    OpenDate: string;
    ProcDate: string;
}

export class AccTypeDataDropDown{
    AccType: number;
    AccTypeDescription: string;
}

export class MemberNoDataModel{
    CtrlBranchNo: number;
    MemName: string;
    MemType: number;
}

export class AccNoDataModel{
    AtyClass: number;
    PrmCorrType: number;
    AccDepRoundingBy: number;
    CalculationPeriod: number;
    FirstInstlDtVisible: boolean = false;
    SecondInstlDtVisible: boolean = false;
    DisbDateVisible: boolean = false;
    DisbAmtVisible: boolean = false;
    NoInstlVisible: boolean = false;
    InstlAmountVisible: boolean = false;
    LastInstlAmtVisible: boolean = false;
    DuePrincVisible: boolean = false;
    DueIntVisible: boolean = false;
    ODIntDateVisible: boolean = false;
    ODIDueIntAmtVisible: boolean = false;
    PeriodVisible: boolean = false;
    DepositMode: number;
    WeeklyDay: number;
}