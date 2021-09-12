import { AbstractClassPart } from "@angular/compiler/src/output/output_ast";
import { IdDescription } from "../../../interfaces/id-description";



export class MemberApplicationInputHelp{  
    LastApplicationNo:number=0;
    ApplicationDate:string;
    MemberType: IdDescription[];
    Gender: IdDescription[];
    Religion: IdDescription[];
    MaritalStatus: IdDescription[];
    BirthPlace: IdDescription[];
    BloodGroup: IdDescription[];
    Nature: IdDescription[];
    Occupation: IdDescription[];
    Nationality: IdDescription[];
    Relation: IdDescription[];
    Regions:IdDescription[];
    VillageList:IdDescription[];
}

export class MemberApplicationModel{
    ID:number=0;
    MemApplicationNo?:number
    ApplicationDate:string;
    MemType?:number;
    MemberName:string;
    MemberNameBang:string;
    FatherName:string;
    MotherName:string;
    SpouseName:string;
    DateOfBirth?:Date;
    Age?:number;
    MemRegNo?:number;
    Gender?:number;
    Religion?:number;
    MaritalStatus?:number;
    PlaceofBirth?:number;
    MemIntroMemNo?:number;
    MemIntroMemNo2?:number;

    PreAddressLine1:string;
    PreVillage?:number;
    PreVillageCode?:number;
    PreTelephone:string;
    PreMobile:string;
    PreEmail:string;

    PerAddressLine1:string;
    PerVillage?:number;

    NationalIdNo:string;
    PassportNo:string;
    PassportIssuePlace:string;
    TIN:string;
    MemBloodGroup?:number;
    IDIssueDt?:Date;
    PassportIssueDate?:Date;
    PassportExpiryDate?:Date;
    LastTaxPayDate?:Date;
    MemAnniversaryDate?:Date;
    EmployerName:string;
    EmployerAddress:string;
    Occupation?:number;
    Nationality?:number;

    MemEduQualification:string;

}

export interface IVillageDetails{
    VillageCode:number,
    VillageName?:string,
    PostOfficeCode?:number,
    DivisionCode?:number,
    DistrictCode?:number,
    UpzilaCode?:number,
    ThanaCode?:number,
    PostOfficeName?:string,
    DivisionName?:string,
    DistrictName?:string,
    UpzilaName?:string,
    ThanaName?:string
}

export interface MemberAutoAccountOpeningModel{
    AccType: number;
    Description: string;
}


export class  MemberInfoForAccountOpeningModel{
    MemType: number;
    MemNo: number;
    AccType: number;
}

export class GenerateNewAccountModel{
    AccType: number;
    Description: string;
    NewAccNo: number;
}

