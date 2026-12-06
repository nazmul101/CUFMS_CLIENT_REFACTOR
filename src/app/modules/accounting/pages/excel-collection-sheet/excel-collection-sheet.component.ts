import { Component, OnDestroy, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { UntypedFormBuilder, UntypedFormControl, UntypedFormGroup } from '@angular/forms';
import { NgxSpinnerService } from 'ngx-spinner';
import { Subject } from 'rxjs';
import { ToastrService } from 'ngx-toastr';
import {
  ExcelCollectionSheetModel,
  ExcelSheetCollectionDataModel,
  ExcelSheetCollectionVerifyParam,
} from 'src/app/Models/excel-collection-sheet.model';
import { ExcelCollectionSheetService } from 'src/app/services/excel-collection-sheet.service';
import { takeUntil } from 'rxjs/operators';
import { SelectListFilter } from 'src/app/filters/select-list-filter';

@Component({
    selector: 'app-excel-collection-sheet',
    templateUrl: './excel-collection-sheet.component.html',
    styleUrls: ['./excel-collection-sheet.component.css', '../_special-function.css'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class ExcelCollectionSheetComponent implements OnInit, OnDestroy {
  dataList: ExcelSheetCollectionDataModel[] = [];
  excelCollectionForm: UntypedFormGroup;
  private destroy$: Subject<void> = new Subject<void>();
  public excelCollectionSheetModel: ExcelCollectionSheetModel =
    new ExcelCollectionSheetModel();

  constructor(
    private fb: UntypedFormBuilder,
    private toaster: ToastrService,
    private pService: ExcelCollectionSheetService,
    private spinner: NgxSpinnerService
  ) { }

  ngOnInit(): void {
    this.initializeForm();
    this.getInputHelp();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private initializeForm() {
    this.excelCollectionForm = this.fb.group({
      OptionId: new UntypedFormControl(1),
      UserId: new UntypedFormControl(''),
      UserCode: new UntypedFormControl(''),
      FromDate: new UntypedFormControl(),
      ToDate: new UntypedFormControl(),
      ChkOldMemNo: new UntypedFormControl(false),
    });
  }

  private getInputHelp(): void {
    this.spinner.show();
    this.pService
      .GetDefaultData()
      .pipe(takeUntil(this.destroy$))
      .subscribe((data) => {
        console.log('from data: ', data)
        this.excelCollectionSheetModel = data;
        this.excelCollectionForm.controls['FromDate'].setValue(
          data.ProcessDate
        );
        this.excelCollectionForm.controls['ToDate'].setValue(data.ProcessDate);
        this.spinner.hide();
      });
  }

  onUserChange(value: number): void {
    var item = new SelectListFilter().getItem(
      this.excelCollectionSheetModel.UserList,
      value
    );
    this.excelCollectionForm.controls['UserId'].setValue(
      item != null ? item.Id : ''
    );
    this.excelCollectionForm.controls['UserCode'].setValue(
      item != null ? item.Id.toString() : ''
    );
  }

  onLoadGlList(): void {
    var fValue = this.excelCollectionForm
      .value as ExcelSheetCollectionVerifyParam;
    this.spinner.show();
    this.pService
      .GetGlList(fValue.OptionId)
      .pipe(takeUntil(this.destroy$))
      .subscribe((data) => {
        this.spinner.hide();
        this.dataList = data;
        console.log('from gl load :', this.dataList);
      });
  }

  onSave(): void {
    var fValue = this.excelCollectionForm
      .value as ExcelSheetCollectionVerifyParam;
    fValue.Data = this.dataList;
    this.spinner.show();
    this.pService
      .SaveSerial(fValue)
      .pipe(takeUntil(this.destroy$))
      .subscribe((data) => {
        this.spinner.hide();
        if (!data.Success) {
          alert(data.Message);
          return;
        }
        alert('Column No. updated successfully.');
      });
  }

  onVerifyColumn(): void {
    var fValue = this.excelCollectionForm
      .value as ExcelSheetCollectionVerifyParam;
    // console.log(fValue);

    this.spinner.show();
    this.pService
      .Verify(fValue)
      .pipe(takeUntil(this.destroy$))
      .subscribe((data) => {
        // console.log('log from varify : ', data);

        this.spinner.hide();
        this.dataList = data.Data;
        if (!data.Success) {
          alert(data.Message);
          console.log('from varify :', this.dataList);

          return;
        }
        alert(data.Message);
      });
  }


  // 5 May 24 Modified for pickup data according to date range
  onExportToExcel(): void {
    this.spinner.show();
    var fValue = this.excelCollectionForm.value as ExcelSheetCollectionVerifyParam;

    // manually convert date strings
    const fromDateStr = fValue.FromDate;
    if (typeof fromDateStr !== 'string') {
      console.log('fromDateStr is not a string:', fValue.FromDate);
      const fromDateObj = new Date(fValue.FromDate);
      fValue.FromDate = `${fromDateObj.getDate()}/${fromDateObj.getMonth() + 1}/${fromDateObj.getFullYear()}`;

    }
    const [day, month, year] = fValue.FromDate.split("/").map(Number);
    const fromDate = new Date(year, month - 1, day); // Month is 0-based

    console.log('fromDate after conversion :', fromDate);

    const toDateStr = fValue.ToDate;
    if (typeof toDateStr !== 'string') {
      console.log('toDateStr is not a string:', fValue.ToDate);
      const toDateObj = new Date(fValue.ToDate);
      fValue.ToDate = `${toDateObj.getDate()}/${toDateObj.getMonth() + 1}/${toDateObj.getFullYear()}`;

    }
    const [day2, month2, year2] = fValue.ToDate.split("/").map(Number);
    const toDate = new Date(year2, month2 - 1, day2); // Month is 0-based

    console.log('toDate after conversion :', toDate);


    // Parse fromDate and toDate strings into Date objects
    //const fromDate: Date = new Date(fValue.FromDate);
    //const toDate: Date = new Date(fValue.ToDate);

    // Check if parsing was successful
    if (isNaN(fromDate.getTime()) || isNaN(toDate.getTime())) {
      console.error('Invalid date format');
      return;
    }

    this.pService
      .ExportToExcel(false, fValue.OptionId, fromDate, toDate)
      .pipe(takeUntil(this.destroy$))
      .subscribe((data) => {
        let link = document.createElement('a');
        console.log(data);

        if (link.download !== undefined) {
          let url = URL.createObjectURL(data);
          link.setAttribute('href', url);
          link.setAttribute(
            'download',
            fValue.OptionId == 1
              ? 'depositCollection'
              : 'disbursementCollection'
          );
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
        }

        this.spinner.hide();
      });
  }

}
