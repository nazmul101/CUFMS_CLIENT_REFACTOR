import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, throwError } from 'rxjs';
import { retry, catchError, tap, map } from 'rxjs/operators';
import { environment } from 'src/environments/environment';
import {
  ExcelCollectionSheetModel,
  ExcelSheetCollectionDataModel,
  ExcelSheetCollectionDataViewModel,
  ExcelSheetCollectionVerifyParam,
} from '../Models/excel-collection-sheet.model';

@Injectable({
  providedIn: 'root',
})
export class ExcelCollectionSheetService {
  readonly apiAction = environment.baseUrl + 'Accounting/ExcelCollectionSheet/';

  constructor(private httpClient: HttpClient) {}

  public GetDefaultData(): Observable<ExcelCollectionSheetModel> {
    return this.httpClient.get<ExcelCollectionSheetModel>(
      this.apiAction + 'GetDefaultData'
    );
  }

  public GetGlList(
    optionId: number
  ): Observable<ExcelSheetCollectionDataModel[]> {
    return this.httpClient.get<ExcelSheetCollectionDataModel[]>(
      this.apiAction + 'GetGlList?optionId=' + optionId
    );
  }

  public SaveSerial(data: ExcelSheetCollectionVerifyParam): Observable<any> {
    return this.httpClient.post<any>(this.apiAction + 'SaveSerial', data);
  }

  public Verify(
    data: ExcelSheetCollectionVerifyParam
  ): Observable<ExcelSheetCollectionDataViewModel> {
    return this.httpClient.post<ExcelSheetCollectionDataViewModel>(
      this.apiAction + 'Verify',
      data
    );
  }

  // 9 May Modified for coditioning for date range
  public ExportToExcel(
    isCheckOldMemNo: boolean,
    optionId: number,
    fromDate: Date,
    toDate: Date
  ): Observable<any> {
    // Format fromDate and toDate as strings
    const formattedFromDate = fromDate.toISOString();
    const formattedToDate = toDate.toISOString();
  
    return this.httpClient.get(
      `${this.apiAction}ExportToExcel`,
      {
        params: {
          isCheckOldMemNo: isCheckOldMemNo.toString(),
          optionId: optionId.toString(),
          fromDate: formattedFromDate,
          toDate: formattedToDate
        },
        responseType: 'blob' as 'json', // Ensure responseType is set correctly
      }
    );
  }
  
  
}
