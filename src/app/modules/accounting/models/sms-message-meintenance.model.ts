import { ApiResponse } from "src/app/interfaces/api-response";
import { IdDescription } from "src/app/interfaces/id-description"
//import * as internal from "stream";

export class SmsMessageMaintenancePageLoadModel{
    FunctionOptionDropDown:IdDescription[] = [];


}
export class SmsMessageMaintenanceTextDataModel{
    //FunctionTextBox: ApiResponse[]=[];
    // AllAccountDropdown:IdDescription[] = [];
    // AllCollectorCodeDropdown:IdDescription[] = [];
    // AllGroupCodeDropdown:IdDescription[] = [];
    // AllGenderDropdown:IdDescription[] = [];
    ProcessDate:string='';
    FromDate:string='';
    ToDate:string='';
    MessageFlag:number;
    TextMessage1:string='';
    TextMessage2:string='';
    TextMessage3:string='';
    TextMessage1B:string='';
    TextMessage2B:string='';
    TextMessage3B:string='';

}