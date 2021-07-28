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
    ApplicationDate:string;
    MemType?:number;
    MemberName:string;
    MemberNameBang:string;
    FatherName:string;
    MotherName:string;
    SpouseName:string;
    DateOfBirth?:Date;
    Age?:number;
    RegionId?:number;
    Gender?:number;
    Religion?:number;
    MaritalStatus?:number;
    PlaceofBirth?:number;
    MemIntroMemNo?:number;
    MemIntroMemNo2?:number;

    PreAddressLine1:string;
    PreVillage?:number;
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

