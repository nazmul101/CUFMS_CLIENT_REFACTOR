
import { IdDescription } from "./id-description";

export class ShowHideAccountTypeField{
    ShowAccountType:boolean;
    ShowDepositMode:boolean;
    ShowWeeklyDay:boolean;
    ShowFineMode:boolean;
    ShowUpdateButton:boolean;
}

export class AccountTypeInputHelp extends ShowHideAccountTypeField{  
    GeneralAccountTypeList: IdDescription[];
    CorrAccountTypeList: IdDescription[];
    AccountTypeList: IdDescription[];
    MemberTypeList: IdDescription[];
    AccountFlagList: IdDescription[];
    AccountModeList: IdDescription[];
    AccountClassList: IdDescription[];
    ProvisionList: IdDescription[];
    TransactionTypeList: IdDescription[]
}

export class AccountTypeViewModel extends ShowHideAccountTypeField{

    Details:AccountTypeDetailsModel;
    MendatoryDepartmentFlag:string;
    ProductGLDesc:string;
    ProvisionGLDesc:string;
    InterestGLDesc:string;
    ExcessIntGLDesc:string;
    ExpenseGLDesc:string;
    AccSuretyGLDesc:string;
    AccSuretyIntGLDesc:string;
    AccBonusGLDesc:string;
    AccFineGLDesc:string;
    AccClosingFeeGLDesc:string;
    AccProcessFeeGLDesc:string;
    AccDepositFeeGLDesc:string;
    ExpenseMode:string;
    ProcessFeeGLCodeLabel:string;
    ErrorMessage:string;
}

export interface AccountTypeDetailsModel{
    AccTypeCode:number;
    AccTypeGuaranty:number;
    AccCorrType:number;
    AccTypeDescription:string;
    AccTypeShortDescription:string;
    AccTypeClass:number;
    AccTypeClassDesc:string;
    AccFlag:number;
    AccTypeMode:number;
    AccCertNo:number;
    AccessT1:number;
    AccessT2:number;
    AccessT3:number;
    AccProvisionMode:number;
    AccDepositMode:number;
    AccDepositModeDesc:string;

    AccWeeklyDay:number;
    AccDepRoundingBy:number;
    AccProductGLCode:number;
    AccProvisionGLCode:number;
    AccInterestGLCode:number;
    AccExcessIntGLCode:number;
    AccExpenseGLCode:number;
    AccFineGLCode:number;

    AccClosingFeeGLCode:number;
    AccProcessFeeGLCode:number;
    AccDepositFeeGLCode:number;
    AccBonusGLCode:number;
    AccSuretyGLCode:number;
    AccSuretyIntGLCode:number;
    AccFineMode:number;
    AccExpenseMode:number;

}

export interface AccountTypeDisplayModel{
    AccountTypeId:number;
    ClassDescription:string;
    TypeDescription:string;
}

export interface AccountTypeGLDetailsModel extends IdDescription{
    Message:string;
}